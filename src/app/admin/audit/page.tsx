import React from "react";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { AdminAuditLogRow } from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

const ACTION_LABELS: Record<string, string> = {
  view_dashboard: "Consultation tableau de bord",
  view_application: "Consultation dossier candidat",
  update_application: "Modification dossier candidat",
  export_csv: "Export CSV",
  send_decision_email: "Envoi e-mail de décision",
  view_partners: "Consultation partenaires",
  update_partner: "Modification partenaire",
};

export default async function AdminAuditPage() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    if (auth.reason === "mfa_required") redirect("/admin/mfa");
    redirect("/admin/login");
  }

  const supabase = getSupabaseServiceClient();
  const { data } = await supabase
    .from("admin_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const logs = (data ?? []) as AdminAuditLogRow[];

  return (
    <div className="min-h-screen bg-[#F6F4FA]">
      <AdminNav adminEmail={auth.email} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Journal d&apos;audit
          </h1>
          <p className="mt-1 text-sm text-[#6B6577]">
            Historique des consultations, modifications, exports CSV et envois
            d&apos;e-mails effectués dans l&apos;espace d&apos;administration.
          </p>
        </div>

        <div className="overflow-hidden rounded-[16px] border border-[#E6DDF5] bg-white">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B6577]">
              Aucune entrée d&apos;audit enregistrée.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#EFEAF7] bg-[#FBF9FE] text-xs uppercase tracking-wider text-[#6B6577]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Administrateur</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Cible</th>
                    <th className="px-4 py-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAF7]">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-[#6B6577]">
                        {new Date(log.created_at).toLocaleString("fr-FR")}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#2A1650]">
                        {log.admin_email}
                      </td>
                      <td className="px-4 py-3 text-[#2A1650]">
                        {ACTION_LABELS[log.action] ?? log.action}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6B6577] font-mono">
                        {log.target_type}
                        {log.target_id ? ` · ${log.target_id.slice(0, 8)}` : ""}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6B6577] font-mono">
                        {log.ip_address ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
