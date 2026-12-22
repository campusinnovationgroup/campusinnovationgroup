import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import {
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  UUID_REGEX,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminPartnerUpdateSchema } from "@/lib/validation";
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
      { ok: false, error: "Identifiant invalide." },
      { status: 400 }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, 16_384);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const parsed = adminPartnerUpdateSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Données invalides." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data: updated, error } = await supabase
      .from("partner_inquiries")
      .update({
        status: parsed.data.status,
        internal_notes: parsed.data.internal_notes,
      })
      .eq("id", id)
      .select("id, status, internal_notes, updated_at")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { ok: false, error: "Demande introuvable." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "update_partner",
      targetType: "partner",
      targetId: id,
      metadata: { status: parsed.data.status },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, partner: updated });
  } catch {
    console.error("[Admin Update Partner] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
