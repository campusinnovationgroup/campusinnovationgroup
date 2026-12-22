export interface TurnstileVerificationResult {
  success: boolean;
  errorMessage?: string;
}

/**
 * Vérifie côté serveur le jeton Cloudflare Turnstile.
 * En production, TURNSTILE_SECRET_KEY est obligatoire.
 * En développement local sans clé configurée, la vérification est journalisée et tolérée.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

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
      errorMessage: "Veuillez valider la vérification anti-robot avant d'envoyer.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", token.trim());
    if (remoteIp) {
      formData.append("remoteip", remoteIp);
    }

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.error("[Turnstile] HTTP error:", response.status);
      return {
        success: false,
        errorMessage: "La vérification de sécurité a échoué. Veuillez réessayer.",
      };
    }

    const data = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      console.warn("[Turnstile] Échec validation:", data["error-codes"]);
      return {
        success: false,
        errorMessage: "La vérification anti-robot n'a pas abouti. Veuillez actualiser et réessayer.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("[Turnstile] Exception lors de la vérification:", error);
    return {
      success: false,
      errorMessage: "Erreur temporaire lors de la vérification anti-robot.",
    };
  }
}
