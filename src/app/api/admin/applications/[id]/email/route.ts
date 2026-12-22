import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminDecisionEmailSchema } from "@/lib/validation";
import { sendDecisionEmail } from "@/lib/email";
import { getClientIp } from "@/lib/utils";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Identifiant de dossier invalide." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corps de requête invalide." },
      { status: 400 }
    );
  }

  const parsed = adminDecisionEmailSchema.safeParse(body);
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
        recipient_email: application.email,
        subject: parsed.data.subject,
        simulated: sendResult.simulated,
      },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({
      ok: true,
      simulated: sendResult.simulated,
    });
  } catch (err) {
    console.error("[Admin Decision Email] Exception:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "L'envoi de l'e-mail a échoué. Vérifiez la configuration Resend côté serveur.",
      },
      { status: 500 }
    );
  }
}
