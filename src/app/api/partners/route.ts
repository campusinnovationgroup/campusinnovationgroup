import { NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { partnerInquirySchema } from "@/lib/validation";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  sendAdminNotificationEmail,
  sendPartnerConfirmationEmail,
} from "@/lib/email";
import { getClientIp } from "@/lib/utils";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Format de requête invalide." },
      { status: 400 }
    );
  }

  if (
    typeof rawBody === "object" &&
    rawBody !== null &&
    "honeypot" in rawBody &&
    typeof (rawBody as { honeypot?: unknown }).honeypot === "string" &&
    (rawBody as { honeypot: string }).honeypot.trim().length > 0
  ) {
    console.warn("[Partners] Soumission bloquée par honeypot.");
    return NextResponse.json(
      { ok: false, error: "La soumission n'a pas pu être validée." },
      { status: 400 }
    );
  }

  const parsed = partnerInquirySchema.safeParse(rawBody);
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

  const rateLimit = await checkSubmissionRateLimit("partner", ip, data.email);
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
      },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();

    const { error } = await supabase.from("partner_inquiries").insert({
      organization_name: data.organization_name,
      sector: data.sector,
      contact_name: data.contact_name,
      contact_role: data.contact_role,
      email: data.email,
      phone: data.phone,
      support_types: data.support_types,
      message: data.message,
      consent_privacy: data.consent_privacy,
    });

    if (error) {
      console.error("[Partners] Erreur Supabase insert:", error);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Une erreur est survenue lors de l'enregistrement de votre demande. Veuillez réessayer.",
        },
        { status: 500 }
      );
    }

    await Promise.allSettled([
      sendPartnerConfirmationEmail({
        to: data.email,
        contactName: data.contact_name,
        organizationName: data.organization_name,
      }),
      sendAdminNotificationEmail({
        subject: `Nouvelle demande partenaire CIG — ${data.organization_name}`,
        summaryLines: [
          `Organisation : ${data.organization_name} (${data.sector})`,
          `Contact : ${data.contact_name} — ${data.contact_role}`,
          `Soutiens envisagés : ${data.support_types.join(", ")}`,
        ],
      }),
    ]);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[Partners] Exception serveur:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Service momentanément indisponible. Veuillez réessayer.",
      },
      { status: 500 }
    );
  }
}
