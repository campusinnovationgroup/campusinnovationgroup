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
import { adminMentorSchema } from "@/lib/validation";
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

  const parsed = adminMentorSchema.safeParse(bodyResult.data);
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
      .from("mentors")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { ok: false, error: "Mentor introuvable." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "update_mentor",
      targetType: "mentor",
      targetId: id,
      metadata: {
        full_name: updated.full_name,
        is_published: updated.is_published,
      },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/partenaires");

    return NextResponse.json({ ok: true, mentor: updated });
  } catch {
    console.error("[Admin Update Mentor] Exception serveur.");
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
      .from("mentors")
      .delete()
      .eq("id", id)
      .select("id, full_name")
      .single();

    if (error || !deleted) {
      return NextResponse.json(
        { ok: false, error: "Mentor introuvable." },
        { status: 404 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "delete_mentor",
      targetType: "mentor",
      targetId: id,
      metadata: { full_name: deleted.full_name },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/partenaires");

    return NextResponse.json({ ok: true, deletedId: id });
  } catch {
    console.error("[Admin Delete Mentor] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
