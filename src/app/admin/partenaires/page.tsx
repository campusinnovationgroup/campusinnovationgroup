import React from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { logAdminAudit, verifyAdminSession } from "@/lib/admin-auth";
import { getAdminShowcaseRecords } from "@/lib/showcase";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { PartnerInquiryRow } from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";
import { PartnersAdminClient } from "@/components/admin/PartnersAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    if (auth.reason === "mfa_required") redirect("/admin/mfa");
    redirect("/admin/login");
  }

  const supabase = getSupabaseServiceClient();
  const [showcase, inquiriesRes] = await Promise.all([
    getAdminShowcaseRecords(),
    supabase
      .from("partner_inquiries")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    reqHeaders.get("x-real-ip") ??
    null;

  await logAdminAudit({
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    action: "view_partners",
    targetType: "partner",
    ipAddress: ip,
  });

  return (
    <div className="min-h-dvh bg-[#F6F4FA]">
      <AdminNav adminEmail={auth.email} />
      <main
        id="contenu-principal"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <PartnersAdminClient
          initialMentors={showcase.mentors}
          initialPartners={showcase.partners}
          inquiries={(inquiriesRes.data ?? []) as PartnerInquiryRow[]}
          schemaMissing={showcase.schemaMissing}
        />
      </main>
    </div>
  );
}
