import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import {
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { adminMentorSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/utils";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: "Accès non autorisé." },
      { status: auth.statusCode }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data, error } = await supabase
      .from("mentors")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json(
        { ok: false, error: "Impossible de charger les mentors." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, mentors: data ?? [] });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
        error: "Données du mentor invalides.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServiceClient();
    const { data: created, error } = await supabase
      .from("mentors")
      .insert(parsed.data)
      .select("*")
      .single();

    if (error || !created) {
      console.error("[Admin Create Mentor] Erreur:", error?.code ?? "unknown");
      return NextResponse.json(
        {
          ok: false,
          error:
            error?.code === "42P01" || error?.code === "PGRST205"
              ? "La table mentors n'existe pas encore dans Supabase."
              : "Impossible d'enregistrer le mentor.",
        },
        { status: 500 }
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "create_mentor",
      targetType: "mentor",
      targetId: created.id,
      metadata: {
        full_name: created.full_name,
        is_published: created.is_published,
      },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/partenaires");

    return NextResponse.json({ ok: true, mentor: created }, { status: 201 });
  } catch {
    console.error("[Admin Create Mentor] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
