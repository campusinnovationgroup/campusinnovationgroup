export interface TurnstileVerificationResult {
  success: boolean;
  errorMessage?: string;
  errorCodes?: string[];
  shouldReset?: boolean;
}

const PLACEHOLDER_SECRETS = new Set(["votre_cle_secrete_turnstile"]);

function normalizeEnvSecret(raw: string | undefined): string {
  const trimmed = raw?.trim() ?? "";
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getTurnstileSecretKey(): string | null {
  const key = normalizeEnvSecret(process.env.TURNSTILE_SECRET_KEY);
  if (!key || PLACEHOLDER_SECRETS.has(key)) {
    return null;
  }
  return key;
}

/**
 * Vérifie côté serveur le jeton Cloudflare Turnstile.
 * En production, TURNSTILE_SECRET_KEY valide est obligatoire.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  _remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secretKey = getTurnstileSecretKey();

  if (!secretKey) {
    if (process.env.NODE_ENV === "production") {
      console.error("[Turnstile] TURNSTILE_SECRET_KEY manquante en production.");
      return {
        success: false,
        errorMessage: "Vérification anti-spam indisponible. Réessayez plus tard.",
      };
    }
    console.warn(
      "[Turnstile] TURNSTILE_SECRET_KEY non configurée : vérification ignorée en développement local."
    );
    return { success: true };
  }

  if (!token || token.trim().length === 0) {
    return {
      success: false,
      shouldReset: true,
      errorMessage: "Veuillez valider la vérification anti-robot avant d'envoyer.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", token.trim());
    // NOTE: `remoteip` est volontairement omis : le domaine Vercel ne résout qu'en IPv4
    // alors que challenges.cloudflare.com répond en dual-stack IPv6/IPv4 ; envoyer
    // l'IPv4 proxy à Cloudflare provoque des rejets sur les réseaux IPv6/CGNAT mobiles.
    void _remoteIp;

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      console.error("[Turnstile] HTTP error:", response.status);
      return {
        success: false,
        shouldReset: true,
        errorMessage: "La vérification de sécurité a échoué. Veuillez réessayer.",
      };
    }

    const data = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      const codes = Array.isArray(data["error-codes"]) ? data["error-codes"] : [];
      if (codes.includes("invalid-input-secret")) {
        console.error(
          "[Turnstile] Configuration invalide : TURNSTILE_SECRET_KEY rejetée par Cloudflare (invalid-input-secret)."
        );
      } else {
        console.warn("[Turnstile] Échec validation:", codes);
      }

      const errorMessage = codes.includes("timeout-or-duplicate")
        ? "La vérification anti-robot a expiré. Veuillez valider à nouveau avant d'envoyer."
        : "La vérification anti-robot n'a pas abouti. Veuillez actualiser la case ci-dessous et réessayer.";

      return {
        success: false,
        errorCodes: codes,
        shouldReset: true,
        errorMessage,
      };
    }

    return { success: true };
  } catch {
    console.error("[Turnstile] Exception lors de la vérification.");
    return {
      success: false,
      shouldReset: true,
      errorMessage: "Erreur temporaire lors de la vérification anti-robot.",
    };
  }
}
