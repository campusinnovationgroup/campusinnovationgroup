import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { buildApplicationsCsv } from "@/lib/csv";
import type { ApplicationRow } from "@/lib/types";
import { getClientIp } from "@/lib/utils";

export async function GET(request: Request) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: "Accès non autorisé." },
      { status: auth.statusCode }
    );
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim() || "";
  const domain = searchParams.get("domain")?.trim() || "";
  const studyLevel = searchParams.get("study_level")?.trim() || "";
  const tag = searchParams.get("tag")?.trim() || "";
  const search = searchParams.get("search")?.trim().toLowerCase() || "";

  try {
    const supabase = getSupabaseServiceClient();
    let query = supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }
    if (studyLevel) {
      query = query.eq("study_level", studyLevel);
    }
    if (domain) {
      query = query.contains("domains", [domain]);
    }
    if (tag) {
      query = query.contains("admin_tags", [tag]);
    }

    const { data, error } = await query;
    if (error) {
      console.error("[Admin Export CSV] Erreur Supabase:", error);
      return NextResponse.json(
        { ok: false, error: "Erreur lors de la préparation de l'export." },
        { status: 500 }
      );
    }

    let rows = (data ?? []) as ApplicationRow[];
    if (search) {
      rows = rows.filter((row) =>
        [
          row.full_name,
          row.email,
          row.field_of_study,
          row.faculty,
          row.problem_statement,
        ]
          .join(" ")
          .toLowerCase()
          .includes(search)
      );
    }

    await logAdminAudit({
      adminUserId: auth.user.id,
      adminEmail: auth.email,
      action: "export_csv",
      targetType: "export",
      metadata: {
        row_count: rows.length,
        filters: { status, domain, studyLevel, tag, hasSearch: Boolean(search) },
      },
      ipAddress: getClientIp(request),
    });

    const csv = buildApplicationsCsv(rows);
    const today = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="candidatures-cig-${today}.csv"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (err) {
    console.error("[Admin Export CSV] Exception:", err);
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de l'export CSV." },
      { status: 500 }
    );
  }
}
