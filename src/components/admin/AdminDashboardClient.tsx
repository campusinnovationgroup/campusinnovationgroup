"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  Loader2,
  Mail,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserCheck,
  XCircle,
} from "lucide-react";
import {
  bulkRetainApplicationsAction,
  cancelSelectionAction,
  resendSelectionEmailAction,
  retainApplicationAction,
} from "@/app/admin/actions";
import {
  ADMIN_TAGS,
  APPLICATION_DOMAINS,
  APPLICATION_STATUS_OPTIONS,
  STUDY_LEVEL_OPTIONS,
} from "@/lib/form-options";
import type {
  ApplicationFollowupRow,
  ApplicationRow,
  SelectionEmailLogRow,
} from "@/lib/types";
import { resolveApplicationFlags } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface AdminDashboardClientProps {
  applications: ApplicationRow[];
  partnerCount: number;
  followups?: ApplicationFollowupRow[];
  selectionEmailLogs?: SelectionEmailLogRow[];
  applicationsClosed?: boolean;
}

const STATUS_BADGE_MAP: Record<
  string,
  {
    label: string;
    variant: "purple" | "gold" | "neutral" | "success" | "warning" | "danger";
  }
> = {
  nouvelle: { label: "Nouvelle", variant: "purple" },
  preselectionnee: { label: "Présélectionnée", variant: "gold" },
  retenue: { label: "Retenue", variant: "success" },
  liste_attente: { label: "Liste d'attente", variant: "warning" },
  refusee: { label: "Refusée", variant: "danger" },
};

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("fr-FR");
  } catch {
    return "";
  }
}

export function AdminDashboardClient({
  applications,
  partnerCount,
  followups = [],
  selectionEmailLogs = [],
  applicationsClosed = true,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const [fieldFilter, setFieldFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [trackFilter, setTrackFilter] = useState("");
  const [followupFilter, setFollowupFilter] = useState("");
  const [sortBy, setSortBy] = useState<
    "recent" | "oldest" | "name" | "status" | "level"
  >("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Sélection groupée et dialogues d'action
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [actionModal, setActionModal] = useState<
    | { type: "retain"; app: ApplicationRow }
    | { type: "resend"; app: ApplicationRow; followup: ApplicationFollowupRow }
    | { type: "cancel"; app: ApplicationRow }
    | { type: "bulk"; count: number }
    | null
  >(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [bulkReport, setBulkReport] = useState<
    Array<{
      applicationId: string;
      fullName: string;
      email: string;
      outcome: string;
      message: string;
    }>
  >([]);

  const followupsByAppId = useMemo(() => {
    const map = new Map<string, ApplicationFollowupRow>();
    for (const f of followups) {
      map.set(f.application_id, f);
    }
    return map;
  }, [followups]);

  const latestLogByAppId = useMemo(() => {
    const map = new Map<string, SelectionEmailLogRow>();
    for (const log of selectionEmailLogs) {
      if (!map.has(log.application_id)) {
        map.set(log.application_id, log);
      }
    }
    return map;
  }, [selectionEmailLogs]);

  const uniqueFields = useMemo(() => {
    const set = new Set<string>();
    for (const app of applications) {
      if (app.field_of_study) set.add(app.field_of_study);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "fr"));
  }, [applications]);

  const stats = useMemo(() => {
    const byDomain = new Map<string, number>();
    const byField = new Map<string, number>();
    const byLevel = new Map<string, number>();
    let fellowCandidates = 0;

    for (const app of applications) {
      for (const dom of app.domains ?? []) {
        byDomain.set(dom, (byDomain.get(dom) ?? 0) + 1);
      }
      byField.set(
        app.field_of_study,
        (byField.get(app.field_of_study) ?? 0) + 1
      );
      byLevel.set(app.study_level, (byLevel.get(app.study_level) ?? 0) + 1);

      if (resolveApplicationFlags(app).wantsFellow) {
        fellowCandidates += 1;
      }
    }

    const toSortedArray = (map: Map<string, number>) =>
      Array.from(map.entries()).sort((a, b) => b[1] - a[1]);

    return {
      total: applications.length,
      retained: applications.filter((a) => a.status === "retenue").length,
      fellowCandidates,
      byDomain: toSortedArray(byDomain),
      byField: toSortedArray(byField).slice(0, 6),
      byLevel: toSortedArray(byLevel),
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = applications.filter((app) => {
      const flags = resolveApplicationFlags(app);
      const f = followupsByAppId.get(app.id);

      if (statusFilter && app.status !== statusFilter) return false;
      if (domainFilter && !(app.domains ?? []).includes(domainFilter))
        return false;
      if (fieldFilter && app.field_of_study !== fieldFilter) return false;
      if (levelFilter && app.study_level !== levelFilter) return false;
      if (tagFilter && !(app.admin_tags ?? []).includes(tagFilter as never))
        return false;
      if (trackFilter === "bootcamp" && !flags.wantsBootcamp) return false;
      if (trackFilter === "fellow" && !flags.wantsFellow) return false;
      if (trackFilter === "mixte" && !(flags.wantsBootcamp && flags.wantsFellow))
        return false;

      if (followupFilter === "attente") {
        if (app.status !== "retenue" || !f || f.completed_at !== null)
          return false;
      } else if (followupFilter === "recue") {
        if (!f || f.completed_at === null || f.withdrawn) return false;
      } else if (followupFilter === "desistement") {
        if (!f || !f.withdrawn) return false;
      }

      if (q) {
        const hay = [
          app.full_name,
          app.email,
          app.field_of_study,
          app.faculty,
          app.problem_statement ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return a.created_at.localeCompare(b.created_at);
        case "name":
          return a.full_name.localeCompare(b.full_name, "fr");
        case "status":
          return a.status.localeCompare(b.status, "fr");
        case "level":
          return a.study_level.localeCompare(b.study_level, "fr");
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });

    return list;
  }, [
    applications,
    followupsByAppId,
    search,
    statusFilter,
    domainFilter,
    fieldFilter,
    levelFilter,
    tagFilter,
    trackFilter,
    followupFilter,
    sortBy,
  ]);

  const activeFiltersCount = [
    statusFilter,
    domainFilter,
    fieldFilter,
    levelFilter,
    tagFilter,
    trackFilter,
    followupFilter,
  ].filter(Boolean).length;

  const exportParams = new URLSearchParams();
  if (statusFilter) exportParams.set("status", statusFilter);
  if (domainFilter) exportParams.set("domain", domainFilter);
  if (levelFilter) exportParams.set("study_level", levelFilter);
  if (tagFilter) exportParams.set("tag", tagFilter);
  if (trackFilter) exportParams.set("track", trackFilter);
  if (followupFilter) exportParams.set("followup", followupFilter);
  if (search.trim()) exportParams.set("search", search.trim());
  const exportUrl = `/api/admin/export${exportParams.toString() ? `?${exportParams.toString()}` : ""}`;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 50) return prev;
      return [...prev, id];
    });
  };

  const renderFollowupSummary = (app: ApplicationRow) => {
    if (app.status !== "retenue") return null;
    const f = followupsByAppId.get(app.id);
    const lastLog = latestLogByAppId.get(app.id);

    const emailText =
      lastLog?.statut === "echec"
        ? `Retenue · échec e-mail (${formatShortDate(lastLog.sent_at)})`
        : f?.sent_at
          ? `Retenue · e-mail envoyé le ${formatShortDate(f.sent_at)}`
          : "Retenue";

    const suiteText = !f
      ? "Suite : en attente"
      : f.withdrawn
        ? "Suite : désistement"
        : f.completed_at
          ? `Suite : reçue le ${formatShortDate(f.completed_at)}`
          : "Suite : en attente";

    return (
      <div className="space-y-0.5 text-xs">
        <p
          className={
            lastLog?.statut === "echec"
              ? "font-medium text-[#991B1B]"
              : "font-medium text-[#065F46]"
          }
        >
          {emailText}
        </p>
        <p
          className={
            f?.withdrawn
              ? "text-[#92400E]"
              : f?.completed_at
                ? "text-[#6F42B8] font-medium"
                : "text-[#6B6577]"
          }
        >
          {suiteText}
        </p>
      </div>
    );
  };

  const renderRowActions = (app: ApplicationRow, compact = false) => {
    const f = followupsByAppId.get(app.id);
    const isRetained = app.status === "retenue";

    if (!isRetained) {
      return (
        <Button
          type="button"
          size="sm"
          onClick={() => setActionModal({ type: "retain", app })}
          className={compact ? "w-full sm:w-auto" : undefined}
        >
          <UserCheck className="h-4 w-4" aria-hidden="true" />
          <span>Retenir</span>
        </Button>
      );
    }

    const canResend = Boolean(
      f && f.completed_at === null && !f.withdrawn && f.resend_count < 3
    );

    return (
      <div className="flex flex-wrap items-center gap-1.5 justify-end">
        {f && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canResend}
            title={
              f.completed_at
                ? "Suite déjà complétée"
                : f.resend_count >= 3
                  ? "Limite de 3 renvois atteinte"
                  : "Renvoyer le lien personnel"
            }
            onClick={() =>
              setActionModal({ type: "resend", app, followup: f })
            }
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Renvoyer{f.resend_count > 0 ? ` (${f.resend_count}/3)` : ""}
            </span>
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setActionModal({ type: "cancel", app })}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Annuler sélection</span>
        </Button>
      </div>
    );
  };

  const confirmModalAction = async () => {
    if (!actionModal) return;
    setActionLoading(true);
    setActionFeedback(null);
    setBulkReport([]);

    try {
      if (actionModal.type === "retain") {
        const res = await retainApplicationAction({
          applicationId: actionModal.app.id,
        });
        setActionFeedback({
          kind: res.ok ? "success" : "error",
          text: res.message,
        });
        setActionModal(null);
        router.refresh();
      } else if (actionModal.type === "resend") {
        const res = await resendSelectionEmailAction({
          applicationId: actionModal.app.id,
        });
        setActionFeedback({
          kind: res.ok ? "success" : "error",
          text: res.message,
        });
        setActionModal(null);
        router.refresh();
      } else if (actionModal.type === "cancel") {
        const res = await cancelSelectionAction({
          applicationId: actionModal.app.id,
        });
        setActionFeedback({
          kind: res.ok ? "success" : "error",
          text: res.message,
        });
        setActionModal(null);
        router.refresh();
      } else if (actionModal.type === "bulk") {
        const res = await bulkRetainApplicationsAction({
          applicationIds: selectedIds,
        });
        if (!res.ok || !res.results) {
          setActionFeedback({
            kind: "error",
            text: res.error || "Échec de l'action groupée.",
          });
        } else {
          setBulkReport(res.results);
          setSelectedIds([]);
          router.refresh();
        }
        setActionModal(null);
      }
    } catch {
      setActionFeedback({
        kind: "error",
        text: "Erreur serveur lors du traitement de l'action.",
      });
      setActionModal(null);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Candidatures reçues
          </h1>
          <p className="mt-1 text-sm text-[#6B6577]">
            Consultez, filtrez, retenez les candidats et exportez les dossiers.
          </p>
        </div>

        <Button asChild variant="outline" className="w-full sm:w-auto">
          <a href={exportUrl}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Exporter CSV ({filteredApplications.length})</span>
          </a>
        </Button>
      </div>

      {/* Feedbacks & rapport d'action groupée */}
      {actionFeedback && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-[14px] border p-4 text-sm ${
            actionFeedback.kind === "success"
              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
          }`}
        >
          <span>{actionFeedback.text}</span>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center shrink-0 text-xs underline cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {bulkReport.length > 0 && (
        <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Résultat de la sélection groupée ({bulkReport.length})
            </h2>
            <button
              type="button"
              onClick={() => setBulkReport([])}
              className="min-h-[44px] px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
            >
              Masquer
            </button>
          </div>
          <ul className="divide-y divide-[#EFEAF7] text-xs sm:text-sm">
            {bulkReport.map((item) => (
              <li
                key={item.applicationId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 py-2.5"
              >
                <div className="min-w-0">
                  <strong className="text-[#2A1650]">{item.fullName}</strong>{" "}
                  <span className="text-[#6B6577] break-all">
                    ({item.email})
                  </span>
                </div>
                <span
                  className={
                    item.outcome === "sent"
                      ? "font-medium text-[#065F46] inline-flex items-center gap-1"
                      : "font-medium text-[#991B1B] inline-flex items-center gap-1"
                  }
                >
                  {item.outcome === "sent" ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {item.outcome === "sent"
                      ? "Envoyé"
                      : item.outcome === "already_retained"
                        ? "Déjà retenu"
                        : "Échec"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Chiffres clés */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[14px] border border-[#E6DDF5] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B6577]">
            Total candidatures
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#2A1650]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-[14px] border border-[#E6DDF5] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B6577]">
            Candidatures retenues
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#065F46]">
            {stats.retained}
          </p>
        </div>
        <div className="rounded-[14px] border border-[#E6DDF5] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B6577]">
            Volontaires Fellows
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#6F42B8]">
            {stats.fellowCandidates}
          </p>
        </div>
        <Link
          href="/admin/partenaires"
          className="block rounded-[14px] border border-[#E6DDF5] bg-white p-5 hover:border-[#6F42B8]/50 transition-colors"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B6577]">
            Partenaires publiés
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#78520E]">
            {partnerCount}
          </p>
        </Link>
      </div>

      {/* Répartitions Domaine / Filière / Niveau */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 rounded-[14px] border border-[#E6DDF5] bg-white p-5">
          <h2 className="font-serif text-base font-semibold text-[#2A1650]">
            Par domaine
          </h2>
          {stats.byDomain.length === 0 ? (
            <p className="mt-3 text-xs text-[#6B6577]">
              Aucune donnée pour le moment.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs sm:text-sm">
              {stats.byDomain.map(([label, count]) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-2 min-w-0"
                >
                  <span className="truncate text-[#6B6577]">{label}</span>
                  <span className="font-semibold text-[#2A1650] tabular-nums shrink-0">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0 rounded-[14px] border border-[#E6DDF5] bg-white p-5">
          <h2 className="font-serif text-base font-semibold text-[#2A1650]">
            Par filière (principales)
          </h2>
          {stats.byField.length === 0 ? (
            <p className="mt-3 text-xs text-[#6B6577]">
              Aucune donnée pour le moment.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs sm:text-sm">
              {stats.byField.map(([label, count]) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-2 min-w-0"
                >
                  <span className="truncate text-[#6B6577]">{label}</span>
                  <span className="font-semibold text-[#2A1650] tabular-nums shrink-0">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0 rounded-[14px] border border-[#E6DDF5] bg-white p-5">
          <h2 className="font-serif text-base font-semibold text-[#2A1650]">
            Par niveau d&apos;études
          </h2>
          {stats.byLevel.length === 0 ? (
            <p className="mt-3 text-xs text-[#6B6577]">
              Aucune donnée pour le moment.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs sm:text-sm">
              {stats.byLevel.map(([label, count]) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-2 min-w-0"
                >
                  <span className="truncate text-[#6B6577]">{label}</span>
                  <span className="font-semibold text-[#2A1650] tabular-nums shrink-0">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Barre de recherche, filtres et barre de sélection groupée */}
      <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 min-w-0">
            <Search
              className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#6B6577]"
              aria-hidden="true"
            />
            <Input
              aria-label="Rechercher un candidat"
              placeholder="Nom, e-mail, filière, problème..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="admin-filters-panel"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-between sm:justify-center gap-2 rounded-[12px] border border-[#D9D1E8] bg-[#FBF9FE] px-4 py-2 text-sm font-medium text-[#2A1650] md:hidden cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#6F42B8]" aria-hidden="true" />
              <span>
                Filtres &amp; tri
                {activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <div
          id="admin-filters-panel"
          className={`${filtersOpen ? "block" : "hidden"} md:block space-y-3`}
        >
          <div className="grid gap-3 md:grid-cols-4">
            <select
              aria-label="Filtrer par statut"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Tous les statuts</option>
              {APPLICATION_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par suivi de dossier"
              value={followupFilter}
              onChange={(e) => setFollowupFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Tous les suivis</option>
              <option value="attente">Suite en attente</option>
              <option value="recue">Suite reçue</option>
              <option value="desistement">Désistement</option>
            </select>

            <select
              aria-label="Filtrer par domaine"
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Tous les domaines</option>
              {APPLICATION_DOMAINS.map((dom) => (
                <option key={dom} value={dom}>
                  {dom}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par niveau"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Tous les niveaux</option>
              {STUDY_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filtrer par filière"
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full sm:w-auto rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Toutes les filières</option>
              {uniqueFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par étiquette"
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full sm:w-auto rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Toutes les étiquettes</option>
              {ADMIN_TAGS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.value}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par parcours"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="min-h-[44px] h-11 w-full sm:w-auto rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="">Tous les parcours</option>
              <option value="bootcamp">Bootcamp</option>
              <option value="fellow">Fellows</option>
              <option value="mixte">Bootcamp + Fellow</option>
            </select>

            <select
              aria-label="Trier les candidatures"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-[44px] h-11 w-full sm:w-auto rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="recent">Plus récentes</option>
              <option value="oldest">Plus anciennes</option>
              <option value="name">Nom (A-Z)</option>
              <option value="level">Niveau d&apos;études</option>
              <option value="status">Statut</option>
            </select>

            {(search || activeFiltersCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("");
                  setDomainFilter("");
                  setFieldFilter("");
                  setLevelFilter("");
                  setTagFilter("");
                  setTrackFilter("");
                  setFollowupFilter("");
                }}
                className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </div>

        {/* Actions groupées (max 50) */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#D4C5F2] bg-[#FBF9FE] px-4 py-3">
            <span className="text-xs sm:text-sm font-medium text-[#2A1650]">
              {selectedIds.length} candidat{selectedIds.length > 1 ? "s" : ""}{" "}
              sélectionné{selectedIds.length > 1 ? "s" : ""} (max 50)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  setActionModal({ type: "bulk", count: selectedIds.length })
                }
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>Retenir la sélection ({selectedIds.length})</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setSelectedIds([])}
              >
                Tout désélectionner
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Liste des candidatures : cartes empilées sur mobile, tableau sur desktop */}
      {filteredApplications.length === 0 ? (
        <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-10 text-center text-sm text-[#6B6577]">
          Aucune candidature ne correspond aux filtres sélectionnés.
        </div>
      ) : (
        <>
          {/* Vue mobile empilée (< md) */}
          <div className="space-y-4 md:hidden">
            {filteredApplications.map((app) => {
              const statusMeta =
                STATUS_BADGE_MAP[app.status] ?? STATUS_BADGE_MAP.nouvelle;
              const flags = resolveApplicationFlags(app);
              const checked = selectedIds.includes(app.id);
              return (
                <article
                  key={app.id}
                  className="rounded-[16px] border border-[#E6DDF5] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <Checkbox
                        aria-label={`Sélectionner ${app.full_name}`}
                        checked={checked}
                        onCheckedChange={() => toggleSelect(app.id)}
                        className="mt-1"
                      />
                      <div className="min-w-0">
                        <h3 className="font-serif text-lg font-semibold text-[#2A1650] break-words">
                          {app.full_name}
                        </h3>
                        <p className="text-xs text-[#6B6577] break-all">
                          {app.email}
                        </p>
                      </div>
                    </div>
                    <Badge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {flags.wantsBootcamp && <Badge variant="purple">Bootcamp</Badge>}
                    {flags.wantsFellow && <Badge variant="gold">Fellow</Badge>}
                  </div>

                  {renderFollowupSummary(app)}

                  <p className="text-sm text-[#2A1650] break-words">
                    {app.field_of_study} ·{" "}
                    <span className="text-[#6B6577]">
                      {app.faculty} ({app.study_level})
                    </span>
                  </p>

                  <p className="text-xs text-[#6B6577] line-clamp-2 break-words">
                    {(app.domains ?? []).join(", ") || "Fellows uniquement"}
                  </p>

                  {(app.admin_tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {app.admin_tags.map((tag) => (
                        <Badge key={tag} variant="neutral">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col gap-2.5 border-t border-[#EFEAF7] pt-3">
                    {renderRowActions(app, true)}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-[#6B6577]">
                        {new Date(app.created_at).toLocaleDateString("fr-FR")}
                      </span>
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/admin/candidats/${app.id}`}>
                          Ouvrir le dossier
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Vue tableau desktop (>= md) */}
          <div className="hidden md:block overflow-hidden rounded-[16px] border border-[#E6DDF5] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EFEAF7] bg-[#FBF9FE] text-xs uppercase tracking-wider text-[#6B6577]">
                  <tr>
                    <th className="w-10 px-3 py-3.5">
                      <span className="sr-only">Sélection</span>
                    </th>
                    <th className="px-4 py-3.5">Candidat</th>
                    <th className="px-4 py-3.5">Parcours</th>
                    <th className="px-4 py-3.5">Formation</th>
                    <th className="px-4 py-3.5">Statut &amp; Suite</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAF7]">
                  {filteredApplications.map((app) => {
                    const statusMeta =
                      STATUS_BADGE_MAP[app.status] ?? STATUS_BADGE_MAP.nouvelle;
                    const flags = resolveApplicationFlags(app);
                    const checked = selectedIds.includes(app.id);
                    return (
                      <tr key={app.id} className="hover:bg-[#FBF9FE]">
                        <td className="px-3 py-3.5 align-top">
                          <Checkbox
                            aria-label={`Sélectionner ${app.full_name}`}
                            checked={checked}
                            onCheckedChange={() => toggleSelect(app.id)}
                          />
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-semibold text-[#2A1650]">
                            {app.full_name}
                          </p>
                          <p className="text-xs text-[#6B6577] break-all">
                            {app.email}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex flex-wrap gap-1">
                            {flags.wantsBootcamp && (
                              <Badge variant="purple">Bootcamp</Badge>
                            )}
                            {flags.wantsFellow && (
                              <Badge variant="gold">Fellow</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="text-[#2A1650]">{app.field_of_study}</p>
                          <p className="text-xs text-[#6B6577]">
                            {app.faculty} · {app.study_level}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge variant={statusMeta.variant}>
                              {statusMeta.label}
                            </Badge>
                            {(app.admin_tags ?? []).map((tag) => (
                              <Badge key={tag} variant="neutral">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          {renderFollowupSummary(app)}
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-[#6B6577] whitespace-nowrap">
                          {new Date(app.created_at).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-4 py-3.5 align-top text-right">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {renderRowActions(app)}
                            <Button asChild size="sm" variant="secondary">
                              <Link href={`/admin/candidats/${app.id}`}>
                                Ouvrir
                              </Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Fenêtres de confirmation obligatoires (Retenir / Renvoyer / Annuler / Groupée) */}
      <Dialog
        open={Boolean(actionModal)}
        onOpenChange={(open) => {
          if (!open && !actionLoading) setActionModal(null);
        }}
      >
        <DialogContent>
          {actionModal?.type === "retain" && (
            <>
              <DialogTitle>Confirmer la sélection</DialogTitle>
              <DialogDescription>
                Retenir{" "}
                <strong className="text-[#2A1650]">
                  {actionModal.app.full_name}
                </strong>{" "}
                ? Un e-mail sera envoyé à{" "}
                <strong className="break-words [overflow-wrap:anywhere] text-[#2A1650]">
                  {actionModal.app.email}
                </strong>{" "}
                avec le lien vers la suite du dossier.
              </DialogDescription>
              {!applicationsClosed && (
                <div className="mt-3 flex items-start gap-2 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Les candidatures ne sont pas encore closes.</span>
                </div>
              )}
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={actionLoading}
                  onClick={() => setActionModal(null)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  disabled={actionLoading}
                  onClick={confirmModalAction}
                >
                  {actionLoading ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Envoi...</span>
                    </>
                  ) : (
                    <span>Retenir et envoyer</span>
                  )}
                </Button>
              </div>
            </>
          )}

          {actionModal?.type === "resend" && (
            <>
              <DialogTitle>Renvoyer l&apos;e-mail de sélection</DialogTitle>
              <DialogDescription>
                Un nouveau lien personnel sera généré et envoyé à{" "}
                <strong className="break-words [overflow-wrap:anywhere] text-[#2A1650]">
                  {actionModal.app.email}
                </strong>
                . L&apos;ancien lien sera immédiatement invalidé (renvoi{" "}
                {actionModal.followup.resend_count + 1}/3).
              </DialogDescription>
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={actionLoading}
                  onClick={() => setActionModal(null)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  disabled={actionLoading}
                  onClick={confirmModalAction}
                >
                  {actionLoading ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Envoi...</span>
                    </>
                  ) : (
                    <span>Confirmer le renvoi</span>
                  )}
                </Button>
              </div>
            </>
          )}

          {actionModal?.type === "cancel" && (
            <>
              <DialogTitle>Annuler la sélection</DialogTitle>
              <DialogDescription>
                Le dossier de{" "}
                <strong className="text-[#2A1650]">
                  {actionModal.app.full_name}
                </strong>{" "}
                repassera à son statut précédent et son lien personnel sera
                immédiatement invalidé.{" "}
                <strong className="text-[#991B1B]">
                  Attention : un e-mail déjà parti ne peut pas être rappelé.
                </strong>
              </DialogDescription>
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={actionLoading}
                  onClick={() => setActionModal(null)}
                >
                  Fermer
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={actionLoading}
                  onClick={confirmModalAction}
                >
                  {actionLoading ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Annulation...</span>
                    </>
                  ) : (
                    <span>Annuler la sélection</span>
                  )}
                </Button>
              </div>
            </>
          )}

          {actionModal?.type === "bulk" && (
            <>
              <DialogTitle>Retenir la sélection</DialogTitle>
              <DialogDescription>
                Retenir{" "}
                <strong className="text-[#2A1650]">
                  {actionModal.count} candidat
                  {actionModal.count > 1 ? "s" : ""}
                </strong>{" "}
                ? Un e-mail contenant son lien personnel sera envoyé à chacun.
              </DialogDescription>
              {!applicationsClosed && (
                <div className="mt-3 flex items-start gap-2 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Les candidatures ne sont pas encore closes.</span>
                </div>
              )}
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={actionLoading}
                  onClick={() => setActionModal(null)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  disabled={actionLoading}
                  onClick={confirmModalAction}
                >
                  {actionLoading ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Traitement...</span>
                    </>
                  ) : (
                    <span>Retenir et envoyer ({actionModal.count})</span>
                  )}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
