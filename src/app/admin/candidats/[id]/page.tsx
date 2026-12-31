import React from "react";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { isApplicationClosed } from "@/config/site";
import { logAdminAudit, verifyAdminSession } from "@/lib/admin-auth";
import { UUID_REGEX } from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type {
  ApplicationFollowupRow,
  ApplicationRow,
  EmailLogRow,
  SelectionEmailLogRow,
} from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";
import { CandidateDetailClient } from "@/components/admin/CandidateDetailClient";

export const dynamic = "force-dynamic";

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    if (auth.reason === "mfa_required") redirect("/admin/mfa");
    redirect("/admin/login");
  }

  const { id } = await params;
  if (!UUID_REGEX.test(id)) {
    notFound();
  }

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
    notFound();
  }

  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    reqHeaders.get("x-real-ip") ??
    null;

  await logAdminAudit({
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    action: "view_application",
    targetType: "application",
    targetId: id,
    ipAddress: ip,
  });

  return (
    <div className="min-h-dvh bg-[#F6F4FA]">
      <AdminNav adminEmail={auth.email} />
      <main
        id="contenu-principal"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <CandidateDetailClient
          application={appRes.data as ApplicationRow}
          emailLogs={(logsRes.data ?? []) as EmailLogRow[]}
          followup={
            followupRes.error
              ? null
              : ((followupRes.data as ApplicationFollowupRow | null) ?? null)
          }
          selectionEmailLogs={
            selLogsRes.error
              ? []
              : ((selLogsRes.data ?? []) as SelectionEmailLogRow[])
          }
          applicationsClosed={isApplicationClosed()}
        />
      </main>
    </div>
  );
}
