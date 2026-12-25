"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import {
  PARTNER_STATUS_OPTIONS,
  type PartnerStatus,
} from "@/lib/form-options";
import type {
  MentorRow,
  PartnerInquiryRow,
  PartnerShowcaseRow,
} from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface PartnersAdminClientProps {
  initialMentors: MentorRow[];
  initialPartners: PartnerShowcaseRow[];
  inquiries: PartnerInquiryRow[];
  schemaMissing: boolean;
}

/**
 * Valide strictement le format, le poids, les dimensions minimales et le ratio :
 * - mentor : portrait carré 1:1 recadré à 256 x 256 px (PNG/JPEG/WebP)
 * - partner : logo cadré 2:1 (320 x 160 px sans rogner, PNG/JPEG/WebP)
 */
async function processShowcaseImage(
  file: File,
  kind: "mentor" | "partner"
): Promise<string> {
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Format refusé : utilisez uniquement PNG, JPEG ou WebP.");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Fichier trop lourd : limite fixée à 2 Mo avant compression.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Impossible de lire l'image."));
      el.src = objectUrl;
    });

    const ratio = img.width / img.height;
    if (kind === "mentor") {
      if (img.width < 100 || img.height < 100) {
        throw new Error("Photo trop petite : minimum 100 x 100 px requis.");
      }
      if (ratio < 0.5 || ratio > 2.0) {
        throw new Error(
          "Format inadapté pour un mentor : choisissez un portrait proche du carré (ratio 1:1 à 2:1)."
        );
      }
    } else {
      if (img.width < 80 || img.height < 40) {
        throw new Error("Logo trop petit : minimum 80 x 40 px requis.");
      }
      if (ratio < 0.5 || ratio > 4.0) {
        throw new Error(
          "Ratio inadapté pour un logo partenaire : accepté de 1:2 à 4:1 (idéal 2:1 ou carré)."
        );
      }
    }

    const canvas = document.createElement("canvas");
    if (kind === "mentor") {
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Traitement image indisponible.");
      const side = Math.min(img.width, img.height);
      const sx = Math.round((img.width - side) / 2);
      const sy = Math.round((img.height - side) / 2);
      ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
    } else {
      canvas.width = 320;
      canvas.height = 160;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Traitement image indisponible.");
      const scale = Math.min(320 / img.width, 160 / img.height);
      const dw = Math.round(img.width * scale);
      const dh = Math.round(img.height * scale);
      const dx = Math.round((320 - dw) / 2);
      const dy = Math.round((160 - dh) / 2);
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    const candidates: Array<[string, number]> =
      file.type === "image/png" && kind === "partner"
        ? [
            ["image/png", 0.9],
            ["image/webp", 0.82],
            ["image/webp", 0.65],
            ["image/jpeg", 0.72],
          ]
        : [
            ["image/webp", 0.82],
            ["image/webp", 0.65],
            ["image/jpeg", 0.75],
          ];

    let dataUrl = "";
    for (const [mime, q] of candidates) {
      const attempt = canvas.toDataURL(mime, q);
      if (attempt.startsWith("data:image/") && attempt.length <= 135_000) {
        dataUrl = attempt;
        break;
      }
    }
    if (!dataUrl) {
      throw new Error("Image trop lourde même après mise au format.");
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function formatApiErrorMessage(
  json: { error?: string; fieldErrors?: Record<string, string[] | undefined> },
  fallback: string
): string {
  const details = Object.values(json.fieldErrors ?? {})
    .flat()
    .filter((msg): msg is string => typeof msg === "string" && msg.length > 0);
  if (details.length > 0) {
    return details.join(" · ");
  }
  return json.error ?? fallback;
}

function LegacyInquiryCard({ partner }: { partner: PartnerInquiryRow }) {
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
    <article className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h3 className="font-serif text-lg font-semibold text-[#2A1650] break-words">
            {partner.organization_name}
          </h3>
          <p className="text-xs text-[#6B6577] break-words">
            {partner.sector} · {partner.contact_name} ({partner.contact_role}) ·{" "}
            {partner.email} · {partner.phone}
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

      <p className="rounded-[12px] bg-[#FBF9FE] border border-[#EFEAF7] p-3 text-sm whitespace-pre-line break-words text-[#2A1650]">
        {partner.message}
      </p>

      <div className="grid gap-3 sm:grid-cols-12 items-end">
        <div className="min-w-0 sm:col-span-3 space-y-1">
          <label
            htmlFor={`legacy-status-${partner.id}`}
            className="block text-xs font-medium text-[#6B6577]"
          >
            Statut
          </label>
          <select
            id={`legacy-status-${partner.id}`}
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
            htmlFor={`legacy-notes-${partner.id}`}
            className="block text-xs font-medium text-[#6B6577]"
          >
            Notes internes
          </label>
          <Textarea
            id={`legacy-notes-${partner.id}`}
            rows={2}
            className="min-h-[48px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Suivi des échanges..."
          />
        </div>

        <div className="sm:col-span-2">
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

export function PartnersAdminClient({
  initialMentors,
  initialPartners,
  inquiries,
  schemaMissing,
}: PartnersAdminClientProps) {
  const [mentors, setMentors] = useState<MentorRow[]>(initialMentors);
  const [partners, setPartners] =
    useState<PartnerShowcaseRow[]>(initialPartners);

  // Formulaire Mentor (ajout ou modification)
  const [editingMentorId, setEditingMentorId] = useState<string | null>(null);
  const [mName, setMName] = useState("");
  const [mRole, setMRole] = useState("");
  const [mOrg, setMOrg] = useState("");
  const [mBio, setMBio] = useState("");
  const [mPhotoUrl, setMPhotoUrl] = useState("");
  const [mOrder, setMOrder] = useState("0");
  const [mPublished, setMPublished] = useState(true);
  const [mBusy, setMBusy] = useState(false);
  const [mMsg, setMMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Formulaire Partenaire (ajout ou modification)
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pSector, setPSector] = useState("");
  const [pContribution, setPContribution] = useState("");
  const [pLogoUrl, setPLogoUrl] = useState("");
  const [pWebsiteUrl, setPWebsiteUrl] = useState("");
  const [pOrder, setPOrder] = useState("0");
  const [pPublished, setPPublished] = useState(true);
  const [pBusy, setPBusy] = useState(false);
  const [pMsg, setPMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const resetMentorForm = () => {
    setEditingMentorId(null);
    setMName("");
    setMRole("");
    setMOrg("");
    setMBio("");
    setMPhotoUrl("");
    setMOrder("0");
    setMPublished(true);
  };

  const resetPartnerForm = () => {
    setEditingPartnerId(null);
    setPName("");
    setPSector("");
    setPContribution("");
    setPLogoUrl("");
    setPWebsiteUrl("");
    setPOrder("0");
    setPPublished(true);
  };

  const handleSaveMentor = async (event: React.FormEvent) => {
    event.preventDefault();
    setMBusy(true);
    setMMsg(null);
    try {
      const payload = {
        full_name: mName,
        role: mRole,
        organization: mOrg,
        bio: mBio,
        photo_url: mPhotoUrl,
        display_order: Number(mOrder) || 0,
        is_published: mPublished,
      };
      const url = editingMentorId
        ? `/api/admin/mentors/${editingMentorId}`
        : "/api/admin/mentors";
      const method = editingMentorId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        mentor?: MentorRow;
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };
      if (!res.ok || !json.ok || !json.mentor) {
        setMMsg({
          ok: false,
          text: formatApiErrorMessage(json, "Impossible d'enregistrer ce mentor."),
        });
        return;
      }

      if (editingMentorId) {
        setMentors((prev) =>
          prev.map((m) => (m.id === editingMentorId ? json.mentor! : m))
        );
        setMMsg({ ok: true, text: "Mentor mis à jour et publié." });
      } else {
        setMentors((prev) => [...prev, json.mentor!]);
        setMMsg({
          ok: true,
          text: "Mentor ajouté. Visible immédiatement sur la page d'accueil.",
        });
      }
      resetMentorForm();
    } catch {
      setMMsg({ ok: false, text: "Erreur réseau." });
    } finally {
      setMBusy(false);
    }
  };

  const handleToggleMentorPublish = async (mentor: MentorRow) => {
    const res = await fetch(`/api/admin/mentors/${mentor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: mentor.full_name,
        role: mentor.role,
        organization: mentor.organization,
        bio: mentor.bio,
        photo_url: mentor.photo_url,
        display_order: mentor.display_order,
        is_published: !mentor.is_published,
      }),
    });
    const json = (await res.json()) as { ok: boolean; mentor?: MentorRow };
    if (res.ok && json.ok && json.mentor) {
      setMentors((prev) =>
        prev.map((m) => (m.id === mentor.id ? json.mentor! : m))
      );
    }
  };

  const handleDeleteMentor = async (id: string) => {
    const res = await fetch(`/api/admin/mentors/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMentors((prev) => prev.filter((m) => m.id !== id));
      if (editingMentorId === id) resetMentorForm();
    }
  };

  const handleSavePartner = async (event: React.FormEvent) => {
    event.preventDefault();
    setPBusy(true);
    setPMsg(null);
    try {
      const payload = {
        name: pName,
        sector: pSector,
        contribution: pContribution,
        logo_url: pLogoUrl,
        website_url: pWebsiteUrl,
        display_order: Number(pOrder) || 0,
        is_published: pPublished,
      };
      const url = editingPartnerId
        ? `/api/admin/showcase-partners/${editingPartnerId}`
        : "/api/admin/showcase-partners";
      const method = editingPartnerId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        partner?: PartnerShowcaseRow;
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };
      if (!res.ok || !json.ok || !json.partner) {
        setPMsg({
          ok: false,
          text: formatApiErrorMessage(json, "Impossible d'enregistrer ce partenaire."),
        });
        return;
      }

      if (editingPartnerId) {
        setPartners((prev) =>
          prev.map((p) => (p.id === editingPartnerId ? json.partner! : p))
        );
        setPMsg({ ok: true, text: "Entreprise partenaire mise à jour." });
      } else {
        setPartners((prev) => [...prev, json.partner!]);
        setPMsg({
          ok: true,
          text: "Entreprise partenaire ajoutée. Visible sur la page d'accueil.",
        });
      }
      resetPartnerForm();
    } catch {
      setPMsg({ ok: false, text: "Erreur réseau." });
    } finally {
      setPBusy(false);
    }
  };

  const handleTogglePartnerPublish = async (partner: PartnerShowcaseRow) => {
    const res = await fetch(`/api/admin/showcase-partners/${partner.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: partner.name,
        sector: partner.sector,
        contribution: partner.contribution,
        logo_url: partner.logo_url,
        website_url: partner.website_url,
        display_order: partner.display_order,
        is_published: !partner.is_published,
      }),
    });
    const json = (await res.json()) as {
      ok: boolean;
      partner?: PartnerShowcaseRow;
    };
    if (res.ok && json.ok && json.partner) {
      setPartners((prev) =>
        prev.map((p) => (p.id === partner.id ? json.partner! : p))
      );
    }
  };

  const handleDeletePartner = async (id: string) => {
    const res = await fetch(`/api/admin/showcase-partners/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPartners((prev) => prev.filter((p) => p.id !== id));
      if (editingPartnerId === id) resetPartnerForm();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Mentors &amp; Entreprises partenaires
          </h1>
          <p className="mt-1 text-sm text-[#6B6577]">
            Ajoutez ou modifiez ici les mentors et entreprises publiés
            directement sur la page d&apos;accueil (aucun formulaire public
            requis).
          </p>
        </div>

        <Button asChild variant="outline">
          <Link href="/">Voir la page d&apos;accueil</Link>
        </Button>
      </div>

      {schemaMissing && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[14px] border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold">
              Tables SQL manquantes dans Supabase (public.mentors / public.partners)
            </p>
            <p>
              Exécutez le script{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs">
                supabase/migrations/20261224_mentors_partners.sql
              </code>{" "}
              dans votre Supabase Dashboard &gt; SQL Editor pour activer
              l&apos;enregistrement.
            </p>
          </div>
        </div>
      )}

      {/* ==================== SECTION MENTORS ==================== */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSaveMentor}
          className="lg:col-span-5 rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#6F42B8]" aria-hidden="true" />
              <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
                {editingMentorId ? "Modifier un mentor" : "Ajouter un mentor"}
              </h2>
            </div>
            {editingMentorId && (
              <button
                type="button"
                onClick={resetMentorForm}
                className="min-h-[44px] px-2 text-xs font-medium text-[#6F42B8] underline cursor-pointer"
              >
                Annuler
              </button>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mentor-name"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Nom complet *
            </label>
            <Input
              id="mentor-name"
              required
              maxLength={120}
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              placeholder="Ex. Nadia Houngbédji"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mentor-role"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Fonction / spécialité *
            </label>
            <Input
              id="mentor-role"
              required
              maxLength={140}
              value={mRole}
              onChange={(e) => setMRole(e.target.value)}
              placeholder="Ex. Directrice produit & innovation"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mentor-org"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Entreprise / institution (facultatif)
            </label>
            <Input
              id="mentor-org"
              maxLength={140}
              value={mOrg}
              onChange={(e) => setMOrg(e.target.value)}
              placeholder="Ex. Cabinet Atlantique"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mentor-bio"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Petit historique / parcours du mentor (2 000 car. max)
            </label>
            <Textarea
              id="mentor-bio"
              rows={4}
              maxLength={2000}
              value={mBio}
              onChange={(e) => setMBio(e.target.value)}
              placeholder="Ex. 8 ans d'expérience dans la finance agricole, ex-fondateur d'une entreprise de logistique au Bénin..."
            />
            <p className="text-[11px] leading-snug text-[#6B6577]">
              Un aperçu s&apos;affiche sur la carte d&apos;accueil ; l&apos;histoire complète
              s&apos;ouvre en cliquant sur la photo du mentor.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="mentor-photo-url"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Photo portrait (format carré 1:1 obligatoire)
            </label>
            <Input
              id="mentor-photo-url"
              maxLength={140000}
              value={mPhotoUrl}
              onChange={(e) => setMPhotoUrl(e.target.value)}
              placeholder="https://.../portrait.jpg (ou importer ci-dessous)"
            />
            <input
              type="file"
              aria-label="Importer une photo mentor"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const dataUrl = await processShowcaseImage(f, "mentor");
                  setMPhotoUrl(dataUrl);
                  setMMsg(null);
                } catch (err) {
                  setMMsg({
                    ok: false,
                    text:
                      err instanceof Error
                        ? err.message
                        : "Impossible de charger l'image.",
                  });
                }
              }}
              className="block w-full text-xs text-[#4F485F] file:mr-3 file:min-h-[44px] file:rounded-[10px] file:border file:border-[#E5DFF0] file:bg-[#F6F4FA] file:px-3 file:text-xs file:font-medium file:text-[#2A1650]"
            />
            <p className="text-[11px] leading-snug text-[#6B6577]">
              Format exigé : PNG, JPEG ou WebP uniquement · Ratio carré 1:1
              (recadré automatiquement à 256 × 256 px, min. 100 × 100 px, max 2 Mo).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div className="space-y-1">
              <label
                htmlFor="mentor-order"
                className="block text-xs font-medium text-[#2A1650]"
              >
                Ordre
              </label>
              <Input
                id="mentor-order"
                type="number"
                min={0}
                max={1000}
                value={mOrder}
                onChange={(e) => setMOrder(e.target.value)}
              />
            </div>

            <label className="flex min-h-[44px] items-center gap-2 pt-4 text-xs font-medium text-[#2A1650] cursor-pointer">
              <input
                type="checkbox"
                checked={mPublished}
                onChange={(e) => setMPublished(e.target.checked)}
                className="h-5 w-5 accent-[#6F42B8]"
              />
              <span>Publié sur l&apos;accueil</span>
            </label>
          </div>

          {mMsg && (
            <p
              className={
                mMsg.ok
                  ? "text-xs font-medium text-[#065F46]"
                  : "text-xs font-medium text-red-700"
              }
            >
              {mMsg.text}
            </p>
          )}

          <Button type="submit" disabled={mBusy} className="w-full">
            {mBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {editingMentorId ? "Mettre à jour le mentor" : "Ajouter ce mentor"}
            </span>
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-[#2A1650]">
            Mentors enregistrés ({mentors.length})
          </h3>
          {mentors.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white p-8 text-center text-sm text-[#6B6577]">
              Aucun mentor enregistré pour l&apos;instant. Ajoutez-en un via le
              formulaire ci-contre pour qu&apos;il apparaisse sur la page
              d&apos;accueil.
            </div>
          ) : (
            <div className="space-y-3">
              {mentors.map((mentor) => (
                <article
                  key={mentor.id}
                  className="rounded-[14px] border border-[#E6DDF5] bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {mentor.photo_url ? (
                      <img
                        src={mentor.photo_url}
                        alt={mentor.full_name}
                        width={44}
                        height={44}
                        className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#E5DFF0]"
                      />
                    ) : (
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFEAF8] font-serif text-sm font-semibold text-[#6F42B8]">
                        {mentor.full_name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-serif text-base font-semibold text-[#2A1650] break-words">
                          {mentor.full_name}
                        </p>
                        <Badge
                          variant={mentor.is_published ? "success" : "neutral"}
                        >
                          {mentor.is_published ? "Publié" : "Masqué"}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#6F42B8] font-medium">
                        {mentor.role}
                        {mentor.organization ? ` · ${mentor.organization}` : ""}
                      </p>
                      {mentor.bio && (
                        <p className="mt-1 text-xs text-[#4F485F] line-clamp-2">
                          {mentor.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleMentorPublish(mentor)}
                      aria-label={
                        mentor.is_published
                          ? `Masquer ${mentor.full_name}`
                          : `Publier ${mentor.full_name}`
                      }
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#E5DFF0] px-3 text-xs font-medium text-[#2A1650] hover:bg-[#F6F4FA] cursor-pointer"
                    >
                      {mentor.is_published ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMentorId(mentor.id);
                        setMName(mentor.full_name);
                        setMRole(mentor.role);
                        setMOrg(mentor.organization);
                        setMBio(mentor.bio);
                        setMPhotoUrl(mentor.photo_url);
                        setMOrder(String(mentor.display_order));
                        setMPublished(mentor.is_published);
                      }}
                      aria-label={`Modifier ${mentor.full_name}`}
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#E5DFF0] px-3 text-xs font-medium text-[#6F42B8] hover:bg-[#F6F4FA] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMentor(mentor.id)}
                      aria-label={`Supprimer ${mentor.full_name}`}
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== SECTION ENTREPRISES PARTENAIRES ==================== */}
      <section className="border-t border-[#E6DDF5] pt-8 grid gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSavePartner}
          className="lg:col-span-5 rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2
                className="h-5 w-5 text-[#6F42B8]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
                {editingPartnerId
                  ? "Modifier une entreprise partenaire"
                  : "Ajouter une entreprise partenaire"}
              </h2>
            </div>
            {editingPartnerId && (
              <button
                type="button"
                onClick={resetPartnerForm}
                className="min-h-[44px] px-2 text-xs font-medium text-[#6F42B8] underline cursor-pointer"
              >
                Annuler
              </button>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-name"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Nom de l&apos;organisation *
            </label>
            <Input
              id="partner-name"
              required
              maxLength={140}
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Ex. Groupe Bénin Tech"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-sector"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Secteur (facultatif)
            </label>
            <Input
              id="partner-sector"
              maxLength={120}
              value={pSector}
              onChange={(e) => setPSector(e.target.value)}
              placeholder="Ex. Services numériques, Agriculture"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-contrib"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Appui au bootcamp (facultatif)
            </label>
            <Input
              id="partner-contrib"
              maxLength={180}
              value={pContribution}
              onChange={(e) => setPContribution(e.target.value)}
              placeholder="Ex. Problèmes terrain, mentorat technique"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-website"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Site web (facultatif)
            </label>
            <Input
              id="partner-website"
              maxLength={500}
              value={pWebsiteUrl}
              onChange={(e) => setPWebsiteUrl(e.target.value)}
              placeholder="https://organisation.bj"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="partner-logo-url"
              className="block text-xs font-medium text-[#2A1650]"
            >
              Logo (format 2:1 ou carré obligatoire : PNG/JPEG/WebP)
            </label>
            <Input
              id="partner-logo-url"
              maxLength={140000}
              value={pLogoUrl}
              onChange={(e) => setPLogoUrl(e.target.value)}
              placeholder="https://.../logo.png (ou importer ci-dessous)"
            />
            <input
              type="file"
              aria-label="Importer un logo partenaire"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const dataUrl = await processShowcaseImage(f, "partner");
                  setPLogoUrl(dataUrl);
                  setPMsg(null);
                } catch (err) {
                  setPMsg({
                    ok: false,
                    text:
                      err instanceof Error
                        ? err.message
                        : "Impossible de charger le logo.",
                  });
                }
              }}
              className="block w-full text-xs text-[#4F485F] file:mr-3 file:min-h-[44px] file:rounded-[10px] file:border file:border-[#E5DFF0] file:bg-[#F6F4FA] file:px-3 file:text-xs file:font-medium file:text-[#2A1650]"
            />
            <p className="text-[11px] leading-snug text-[#6B6577]">
              Format exigé : PNG, JPEG ou WebP (sans SVG) · Cadré automatiquement en
              320 × 160 px sans déborder (min. 80 × 40 px, max 2 Mo).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div className="space-y-1">
              <label
                htmlFor="partner-order"
                className="block text-xs font-medium text-[#2A1650]"
              >
                Ordre
              </label>
              <Input
                id="partner-order"
                type="number"
                min={0}
                max={1000}
                value={pOrder}
                onChange={(e) => setPOrder(e.target.value)}
              />
            </div>

            <label className="flex min-h-[44px] items-center gap-2 pt-4 text-xs font-medium text-[#2A1650] cursor-pointer">
              <input
                type="checkbox"
                checked={pPublished}
                onChange={(e) => setPPublished(e.target.checked)}
                className="h-5 w-5 accent-[#6F42B8]"
              />
              <span>Publié sur l&apos;accueil</span>
            </label>
          </div>

          {pMsg && (
            <p
              className={
                pMsg.ok
                  ? "text-xs font-medium text-[#065F46]"
                  : "text-xs font-medium text-red-700"
              }
            >
              {pMsg.text}
            </p>
          )}

          <Button type="submit" disabled={pBusy} className="w-full">
            {pBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {editingPartnerId
                ? "Mettre à jour ce partenaire"
                : "Ajouter cette entreprise"}
            </span>
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-[#2A1650]">
            Entreprises partenaires ({partners.length})
          </h3>
          {partners.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white p-8 text-center text-sm text-[#6B6577]">
              Aucune entreprise partenaire enregistrée pour l&apos;instant.
            </div>
          ) : (
            <div className="space-y-3">
              {partners.map((partner) => (
                <article
                  key={partner.id}
                  className="rounded-[14px] border border-[#E6DDF5] bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {partner.logo_url ? (
                      <img
                        src={partner.logo_url}
                        alt={`Logo de ${partner.name}`}
                        width={44}
                        height={44}
                        className="h-11 w-11 shrink-0 rounded-[10px] object-contain border border-[#E5DFF0] p-1"
                      />
                    ) : (
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#FBF9FE] border border-[#E5DFF0] text-[#6F42B8]">
                        <Building2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-serif text-base font-semibold text-[#2A1650] break-words">
                          {partner.name}
                        </p>
                        <Badge
                          variant={partner.is_published ? "success" : "neutral"}
                        >
                          {partner.is_published ? "Publié" : "Masqué"}
                        </Badge>
                      </div>
                      {partner.sector && (
                        <p className="text-xs font-medium text-[#78520E]">
                          {partner.sector}
                        </p>
                      )}
                      {partner.contribution && (
                        <p className="mt-1 text-xs text-[#4F485F]">
                          {partner.contribution}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePartnerPublish(partner)}
                      aria-label={
                        partner.is_published
                          ? `Masquer ${partner.name}`
                          : `Publier ${partner.name}`
                      }
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#E5DFF0] px-3 text-xs font-medium text-[#2A1650] hover:bg-[#F6F4FA] cursor-pointer"
                    >
                      {partner.is_published ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPartnerId(partner.id);
                        setPName(partner.name);
                        setPSector(partner.sector);
                        setPContribution(partner.contribution);
                        setPLogoUrl(partner.logo_url);
                        setPWebsiteUrl(partner.website_url);
                        setPOrder(String(partner.display_order));
                        setPPublished(partner.is_published);
                      }}
                      aria-label={`Modifier ${partner.name}`}
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#E5DFF0] px-3 text-xs font-medium text-[#6F42B8] hover:bg-[#F6F4FA] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePartner(partner.id)}
                      aria-label={`Supprimer ${partner.name}`}
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Historique éventuel des demandes existantes */}
      {inquiries.length > 0 && (
        <details className="rounded-[16px] border border-[#E6DDF5] bg-white p-5">
          <summary className="min-h-[44px] flex items-center justify-between font-serif text-base font-semibold text-[#2A1650] cursor-pointer">
            <span>Historique des demandes enregistrées ({inquiries.length})</span>
          </summary>
          <div className="mt-4 space-y-4">
            {inquiries.map((inquiry) => (
              <LegacyInquiryCard key={inquiry.id} partner={inquiry} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
