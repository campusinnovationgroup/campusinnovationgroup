import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import {
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  UUID_REGEX,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminApplicationUpdateSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/utils";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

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

  const bodyResult = await readJsonBodyWithLimit(request, 32_768);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const parsed = adminApplicationUpdateSchema.safeParse(bodyResult.data);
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
      console.error("[Admin Update Application] Échec:", error?.code ?? "not_found");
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
  } catch {
    console.error("[Admin Update Application] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de la sauvegarde." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

  try {
    const supabase = getSupabaseServiceClient();
    const { data: deleted, error } = await supabase
      .from("applications")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error || !deleted) {
      return NextResponse.json(
        { ok: false, error: "Dossier introuvable ou déjà supprimé." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "delete_application",
      targetType: "application",
      targetId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch {
    console.error("[Admin Delete Application] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de la suppression." },
      { status: 500 }
    );
  }
}
