import { NextResponse } from "next/server";
import { verifyAdminSession, logAdminAudit } from "@/lib/admin-auth";
import {
  ADMIN_TAGS,
  APPLICATION_DOMAINS,
  APPLICATION_STATUS_OPTIONS,
  STUDY_LEVEL_OPTIONS,
} from "@/lib/form-options";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import { handleStrictCorsPreflight } from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { buildApplicationsCsv } from "@/lib/csv";
import type { ApplicationFollowupRow, ApplicationRow } from "@/lib/types";
import { getClientIp, resolveApplicationFlags } from "@/lib/utils";

const ALLOWED_STATUSES = new Set<string>(
  APPLICATION_STATUS_OPTIONS.map((o) => o.value)
);
const ALLOWED_DOMAINS = new Set<string>(APPLICATION_DOMAINS);
const ALLOWED_LEVELS = new Set<string>(STUDY_LEVEL_OPTIONS);
const ALLOWED_TAGS = new Set<string>(ADMIN_TAGS.map((t) => t.value));

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function GET(request: Request) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: "Accès non autorisé." },
      { status: auth.statusCode }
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
      {
        ok: false,
        error:
          "Trop d'exports demandés récemment. Veuillez patienter avant de réessayer.",
      },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawStatus = searchParams.get("status")?.trim() || "";
  const rawDomain = searchParams.get("domain")?.trim() || "";
  const rawStudyLevel = searchParams.get("study_level")?.trim() || "";
  const rawTag = searchParams.get("tag")?.trim() || "";
  const rawTrack = searchParams.get("track")?.trim() || "";
  const rawFollowup = searchParams.get("followup")?.trim() || "";
  const search = (searchParams.get("search")?.trim() || "")
    .slice(0, 120)
    .toLowerCase();

  const status = rawStatus && ALLOWED_STATUSES.has(rawStatus) ? rawStatus : "";
  const domain = rawDomain && ALLOWED_DOMAINS.has(rawDomain) ? rawDomain : "";
  const studyLevel =
    rawStudyLevel && ALLOWED_LEVELS.has(rawStudyLevel) ? rawStudyLevel : "";
  const tag = rawTag && ALLOWED_TAGS.has(rawTag) ? rawTag : "";
  const track = ["bootcamp", "fellow", "mixte"].includes(rawTrack)
    ? rawTrack
    : "";
  const followupFilter = ["attente", "recue", "desistement"].includes(
    rawFollowup
  )
    ? rawFollowup
    : "";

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

    const [{ data, error }, followupsRes] = await Promise.all([
      query,
      supabase.from("application_followups").select("*"),
    ]);
    if (error) {
      console.error("[Admin Export CSV] Échec lecture:", error.code ?? "unknown");
      return NextResponse.json(
        { ok: false, error: "Erreur lors de la préparation de l'export." },
        { status: 500 }
      );
    }

    const followupsByAppId = new Map<string, ApplicationFollowupRow>();
    if (!followupsRes.error && followupsRes.data) {
      for (const f of followupsRes.data as ApplicationFollowupRow[]) {
        followupsByAppId.set(f.application_id, f);
      }
    }

    let rows = (data ?? []) as ApplicationRow[];
    if (track) {
      rows = rows.filter((row) => {
        const flags = resolveApplicationFlags(row);
        if (track === "bootcamp") return flags.wantsBootcamp;
        if (track === "fellow") return flags.wantsFellow;
        if (track === "mixte") return flags.wantsBootcamp && flags.wantsFellow;
        return true;
      });
    }
    if (followupFilter) {
      rows = rows.filter((row) => {
        const f = followupsByAppId.get(row.id);
        if (!f || row.status !== "retenue") return false;
        if (followupFilter === "attente") return f.completed_at === null;
        if (followupFilter === "recue")
          return f.completed_at !== null && !f.withdrawn;
        if (followupFilter === "desistement") return Boolean(f.withdrawn);
        return true;
      });
    }
    if (search) {
      rows = rows.filter((row) =>
        [
          row.full_name,
          row.email,
          row.field_of_study,
          row.faculty,
          row.problem_statement ?? "",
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
        filters: {
          status,
          domain,
          studyLevel,
          tag,
          track,
          followup: followupFilter,
          hasSearch: Boolean(search),
        },
      },
      ipAddress: ip,
    });

    const csv = buildApplicationsCsv(rows, followupsByAppId);
    const today = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="candidatures-cig-${today}.csv"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch {
    console.error("[Admin Export CSV] Exception serveur.");
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de l'export CSV." },
      { status: 500 }
    );
  }
}
