import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminApplicationUpdateSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/utils";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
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

  const parsed = adminApplicationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Données de mise à jour invalides.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data: updated, error } = await supabase
      .from("applications")
      .update({
        status: parsed.data.status,
        admin_tags: parsed.data.admin_tags,
        internal_notes: parsed.data.internal_notes,
      })
      .eq("id", id)
      .select("id, status, admin_tags, internal_notes, updated_at")
      .single();

    if (error || !updated) {
      console.error("[Admin Update Application] Erreur:", error);
      return NextResponse.json(
        { ok: false, error: "Impossible de mettre à jour ce dossier." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "update_application",
      targetType: "application",
      targetId: id,
      metadata: {
        status: parsed.data.status,
        admin_tags: parsed.data.admin_tags,
      },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, application: updated });
  } catch (err) {
    console.error("[Admin Update Application] Exception:", err);
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de la sauvegarde." },
      { status: 500 }
    );
  }
}
