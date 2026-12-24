import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import {
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  UUID_REGEX,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminPartnerShowcaseSchema } from "@/lib/validation";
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

  const bodyResult = await readJsonBodyWithLimit(request, 262_144);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const parsed = adminPartnerShowcaseSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Données invalides.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data: updated, error } = await supabase
      .from("partners")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { ok: false, error: "Partenaire introuvable." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "update_partner_showcase",
      targetType: "partner_showcase",
      targetId: id,
      metadata: {
        name: updated.name,
        is_published: updated.is_published,
      },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/partenaires");

    return NextResponse.json({ ok: true, partner: updated });
  } catch {
    console.error("[Admin Update Partner Showcase] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur." },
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
      { ok: false, error: "Identifiant invalide." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data: deleted, error } = await supabase
      .from("partners")
      .delete()
      .eq("id", id)
      .select("id, name")
      .single();

    if (error || !deleted) {
      return NextResponse.json(
        { ok: false, error: "Partenaire introuvable." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "delete_partner_showcase",
      targetType: "partner_showcase",
      targetId: id,
      metadata: { name: deleted.name },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/partenaires");

    return NextResponse.json({ ok: true, deletedId: id });
  } catch {
    console.error("[Admin Delete Partner Showcase] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
