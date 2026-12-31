import React from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { isApplicationClosed } from "@/config/site";
import { logAdminAudit, verifyAdminSession } from "@/lib/admin-auth";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type {
  ApplicationFollowupRow,
  ApplicationRow,
  SelectionEmailLogRow,
} from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    if (auth.reason === "mfa_required") {
      redirect("/admin/mfa");
    }
    redirect(
      auth.reason === "session_expired"
        ? "/admin/login?reason=expired"
        : auth.reason === "not_allowlisted"
          ? "/admin/login?reason=unauthorized"
          : "/admin/login"
    );
  }

  const supabase = getSupabaseServiceClient();
  const [appsRes, partnersCountRes, followupsRes, selLogsRes] =
    await Promise.all([
      supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("partners")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase.from("application_followups").select("*"),
      supabase
        .from("email_log")
        .select("*")
        .eq("type", "selection")
        .order("sent_at", { ascending: false }),
    ]);

  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    reqHeaders.get("x-real-ip") ??
    null;

  await logAdminAudit({
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    action: "view_dashboard",
    targetType: "dashboard",
    metadata: { total_applications: appsRes.data?.length ?? 0 },
    ipAddress: ip,
  });

  const applications = (appsRes.data ?? []) as ApplicationRow[];
  const partnerCount = partnersCountRes.count ?? 0;
  const followups = (
    followupsRes.error ? [] : (followupsRes.data ?? [])
  ) as ApplicationFollowupRow[];
  const selectionEmailLogs = (
    selLogsRes.error ? [] : (selLogsRes.data ?? [])
  ) as SelectionEmailLogRow[];

  return (
    <div className="min-h-dvh bg-[#F6F4FA]">
      <AdminNav adminEmail={auth.email} />
      <main
        id="contenu-principal"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <AdminDashboardClient
          applications={applications}
          partnerCount={partnerCount}
          followups={followups}
          selectionEmailLogs={selectionEmailLogs}
          applicationsClosed={isApplicationClosed()}
        />
      </main>
    </div>
  );
}
