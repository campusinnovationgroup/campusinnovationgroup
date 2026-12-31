import { NextResponse } from "next/server";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import { sendPrivacyRequestAdminEmail } from "@/lib/email";
import {
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { privacyRequestSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/utils";

const REQUEST_TYPE_LABELS = {
  access: "Droit d'accès",
  rectification: "Droit de rectification",
  deletion: "Droit à l'effacement / suppression",
  opposition: "Droit d'opposition",
} as const;

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function POST(request: Request) {
  const csrf = validateCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { ok: false, error: csrf.error },
      { status: 403 }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, 16_384);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }
  const rawBody = bodyResult.data;

  if (
    typeof rawBody === "object" &&
    rawBody !== null &&
    "honeypot" in rawBody &&
    typeof (rawBody as { honeypot?: unknown }).honeypot === "string" &&
    (rawBody as { honeypot: string }).honeypot.trim().length > 0
  ) {
    return NextResponse.json(
      { ok: false, error: "La demande n'a pas pu être validée." },
      { status: 400 }
    );
  }

  const parsed = privacyRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Certains champs sont invalides ou incomplets.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const ip = getClientIp(request);

  const rateLimit = await checkSubmissionRateLimit("privacy", ip, data.email);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Trop de demandes ont été envoyées récemment. Merci de réessayer ultérieurement.",
      },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const turnstile = await verifyTurnstileToken(data.turnstile_token, ip);
  if (!turnstile.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          turnstile.errorMessage ??
          "La vérification de sécurité n'a pas abouti.",
        turnstileReset: Boolean(turnstile.shouldReset),
      },
      { status: 400 }
    );
  }

  try {
    await sendPrivacyRequestAdminEmail({
      fullName: data.full_name,
      requesterEmail: data.email,
      requestTypeLabel: REQUEST_TYPE_LABELS[data.request_type],
      details: data.details,
    });
  } catch {
    console.error("[PrivacyRequest] Échec de notification administrateur.");
  }

  // Réponse volontairement uniforme (aucune divulgation sur la présence ou non d'un dossier)
  return NextResponse.json({ ok: true }, { status: 200 });
}
