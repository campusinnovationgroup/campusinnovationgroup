import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import { handleStrictCorsPreflight, UUID_REGEX } from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { getClientIp } from "@/lib/utils";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function GET(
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

  const ip = getClientIp(request);
  const rateLimit = await checkSubmissionRateLimit(
    "admin_export",
    ip,
    auth.email
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Trop d'exports demandés récemment." },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const [appRes, logsRes, followupRes, selLogsRes] = await Promise.all([
      supabase.from("applications").select("*").eq("id", id).single(),
      supabase
        .from("email_logs")
        .select("*")
        .eq("application_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("application_followups")
        .select("*")
        .eq("application_id", id)
        .maybeSingle(),
      supabase
        .from("email_log")
        .select("*")
        .eq("application_id", id)
        .order("sent_at", { ascending: false }),
    ]);

    if (appRes.error || !appRes.data) {
      return NextResponse.json(
        { ok: false, error: "Dossier introuvable." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "export_candidate_data",
      targetType: "application",
      targetId: id,
      ipAddress: ip,
    });

    const sanitizedFollowup = followupRes.data
      ? { ...followupRes.data, token_hash: undefined }
      : null;

    const payload = JSON.stringify(
      {
        exported_at: new Date().toISOString(),
        application: appRes.data,
        followup: sanitizedFollowup,
        selection_email_logs: selLogsRes.error ? [] : (selLogsRes.data ?? []),
        email_logs: logsRes.data ?? [],
      },
      null,
      2
    );

    return new NextResponse(payload, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="dossier-cig-${id}.json"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch {
    console.error("[Admin Export Candidate JSON] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur lors de l'export du dossier." },
      { status: 500 }
    );
  }
}
