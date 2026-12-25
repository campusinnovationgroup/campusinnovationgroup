import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  UUID_REGEX,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminDecisionEmailSchema } from "@/lib/validation";
import { EmailDeliveryConfigError, sendDecisionEmail } from "@/lib/email";
import { getClientIp } from "@/lib/utils";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: "Accès non autorisé." },
      { status: auth.statusCode }
    );
  }

  const csrf = validateCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { ok: false, error: csrf.error },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Identifiant de dossier invalide." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rateLimit = await checkSubmissionRateLimit("admin_email", ip, auth.email);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Trop d'e-mails envoyés récemment. Merci de patienter.",
      },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, 32_768);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const parsed = adminDecisionEmailSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Objet ou contenu du message invalide.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data: application, error: fetchError } = await supabase
      .from("applications")
      .select("id, full_name, email, status")
      .eq("id", id)
      .single();

    if (fetchError || !application) {
      return NextResponse.json(
        { ok: false, error: "Candidat introuvable." },
        { status: 404 }
      );
    }

    const sendResult = await sendDecisionEmail({
      to: application.email,
      subject: parsed.data.subject,
      bodyText: parsed.data.body,
      decisionStatus: parsed.data.decision_status ?? application.status,
    });

    await supabase.from("email_logs").insert({
      application_id: application.id,
      sent_by_email: auth.email,
      recipient_email: application.email,
      subject: parsed.data.subject,
      body_preview: parsed.data.body.slice(0, 500),
      decision_status: parsed.data.decision_status ?? application.status,
      provider_message_id: sendResult.id,
    });

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "send_decision_email",
      targetType: "application",
      targetId: application.id,
      metadata: {
        decision_status: parsed.data.decision_status ?? application.status,
        simulated: sendResult.simulated,
      },
      ipAddress: ip,
    });

    return NextResponse.json({
      ok: true,
      simulated: sendResult.simulated,
    });
  } catch (err) {
    if (err instanceof EmailDeliveryConfigError) {
      return NextResponse.json(
        {
          ok: false,
          error: err.message,
        },
        { status: 422 }
      );
    }
    console.error("[Admin Decision Email] Exception serveur.");
    return NextResponse.json(
      {
        ok: false,
        error:
          "L'envoi de l'e-mail a échoué. Vérifiez la configuration d'envoi côté serveur.",
      },
      { status: 500 }
    );
  }
}
