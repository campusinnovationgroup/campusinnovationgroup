"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  PARTNER_STATUS_OPTIONS,
  type PartnerStatus,
} from "@/lib/form-options";
import type { PartnerInquiryRow } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface PartnersAdminClientProps {
  partners: PartnerInquiryRow[];
}

function PartnerCard({ partner }: { partner: PartnerInquiryRow }) {
  const [status, setStatus] = useState<PartnerStatus>(partner.status);
  const [notes, setNotes] = useState(partner.internal_notes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/partners/${partner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, internal_notes: notes }),
      });
      if (response.ok) {
        setSaved(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h2 className="font-serif text-xl font-semibold text-[#2A1650] break-words">
            {partner.organization_name}
          </h2>
          <p className="text-sm text-[#6B6577] break-words">
            {partner.sector} · Contact : {partner.contact_name} (
            {partner.contact_role})
          </p>
          <p className="text-xs text-[#6B6577] break-all">
            {partner.email} · {partner.phone} · Reçue le{" "}
            {new Date(partner.created_at).toLocaleDateString("fr-FR")}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {partner.support_types.map((type) => (
            <Badge key={type} variant="purple">
              {type}
            </Badge>
          ))}
        </div>
      </div>

      <p className="rounded-[12px] bg-[#FBF9FE] border border-[#EFEAF7] p-4 text-sm whitespace-pre-line break-words text-[#2A1650]">
        {partner.message}
      </p>

      <div className="grid gap-4 sm:grid-cols-12 items-end">
        <div className="min-w-0 sm:col-span-3 space-y-1">
          <label
            htmlFor={`partner-status-${partner.id}`}
            className="block text-xs font-medium text-[#6B6577]"
          >
            Statut
          </label>
          <select
            id={`partner-status-${partner.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value as PartnerStatus)}
            className="min-h-[44px] h-11 w-full rounded-[10px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
          >
            {PARTNER_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0 sm:col-span-7 space-y-1">
          <label
            htmlFor={`partner-notes-${partner.id}`}
            className="block text-xs font-medium text-[#6B6577]"
          >
            Notes internes
          </label>
          <Textarea
            id={`partner-notes-${partner.id}`}
            rows={2}
            className="min-h-[48px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Suivi des échanges..."
          />
        </div>

        <div className="sm:col-span-2 flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="w-full"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <span>Enregistrer</span>
            )}
          </Button>
        </div>
      </div>

      {saved && (
        <p className="inline-flex items-center gap-1 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mis à jour.</span>
        </p>
      )}
    </article>
  );
}

export function PartnersAdminClient({ partners }: PartnersAdminClientProps) {
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = useMemo(() => {
    if (!statusFilter) return partners;
    return partners.filter((p) => p.status === statusFilter);
  }, [partners, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Demandes de partenariat
          </h1>
          <p className="mt-1 text-sm text-[#6B6577]">
            Suivi des organisations souhaitant soutenir le programme.
          </p>
        </div>

        <select
          aria-label="Filtrer par statut partenaire"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] h-11 w-full sm:w-auto rounded-[10px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
        >
          <option value="">Tous les statuts</option>
          {PARTNER_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-10 text-center text-sm text-[#6B6577]">
          Aucune demande de partenariat pour ce filtre.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((partner) => (
            <PartnerCard key={partner.id} partner={partner} />
          ))}
        </div>
      )}
    </div>
  );
}
