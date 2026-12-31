"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Download, Search, SlidersHorizontal } from "lucide-react";
import {
  ADMIN_TAGS,
  APPLICATION_DOMAINS,
  APPLICATION_STATUS_OPTIONS,
  STUDY_LEVEL_OPTIONS,
} from "@/lib/form-options";
import type { ApplicationRow } from "@/lib/types";
import { resolveApplicationFlags } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminDashboardClientProps {
  applications: ApplicationRow[];
  partnerCount: number;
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

export function AdminDashboardClient({
  applications,
  partnerCount,
}: AdminDashboardClientProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const [fieldFilter, setFieldFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [trackFilter, setTrackFilter] = useState("");
  const [sortBy, setSortBy] = useState<
    "recent" | "oldest" | "name" | "status" | "level"
  >("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);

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
    search,
    statusFilter,
    domainFilter,
    fieldFilter,
    levelFilter,
    tagFilter,
    trackFilter,
    sortBy,
  ]);

  const activeFiltersCount = [
    statusFilter,
    domainFilter,
    fieldFilter,
    levelFilter,
    tagFilter,
    trackFilter,
  ].filter(Boolean).length;

  const exportParams = new URLSearchParams();
  if (statusFilter) exportParams.set("status", statusFilter);
  if (domainFilter) exportParams.set("domain", domainFilter);
  if (levelFilter) exportParams.set("study_level", levelFilter);
  if (tagFilter) exportParams.set("tag", tagFilter);
  if (trackFilter) exportParams.set("track", trackFilter);
  if (search.trim()) exportParams.set("search", search.trim());
  const exportUrl = `/api/admin/export${exportParams.toString() ? `?${exportParams.toString()}` : ""}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Candidatures reçues
          </h1>
          <p className="mt-1 text-sm text-[#6B6577]">
            Consultez, filtrez, annotez manuellement et exportez les dossiers
            enregistrés.
          </p>
        </div>

        <Button asChild variant="outline" className="w-full sm:w-auto">
          <a href={exportUrl}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Exporter CSV ({filteredApplications.length})</span>
          </a>
        </Button>
      </div>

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

      {/* Barre de recherche & panneau de filtres repliable sur mobile */}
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

            <select
              aria-label="Trier les candidatures"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
            >
              <option value="recent">Plus récentes</option>
              <option value="oldest">Plus anciennes</option>
              <option value="name">Nom (A-Z)</option>
              <option value="level">Niveau d&apos;études</option>
              <option value="status">Statut</option>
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
                }}
                className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </div>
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
              return (
                <article
                  key={app.id}
                  className="rounded-[16px] border border-[#E6DDF5] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg font-semibold text-[#2A1650] break-words">
                        {app.full_name}
                      </h3>
                      <p className="text-xs text-[#6B6577] break-all">
                        {app.email}
                      </p>
                    </div>
                    <Badge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {flags.wantsBootcamp && <Badge variant="purple">Bootcamp</Badge>}
                    {flags.wantsFellow && <Badge variant="gold">Fellow</Badge>}
                  </div>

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

                  <div className="flex items-center justify-between gap-3 border-t border-[#EFEAF7] pt-3">
                    <span className="text-xs text-[#6B6577]">
                      {new Date(app.created_at).toLocaleDateString("fr-FR")}
                    </span>
                    <Button asChild size="sm" variant="secondary">
                      <Link href={`/admin/candidats/${app.id}`}>
                        Ouvrir le dossier
                      </Link>
                    </Button>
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
                    <th className="px-4 py-3.5">Candidat</th>
                    <th className="px-4 py-3.5">Parcours</th>
                    <th className="px-4 py-3.5">Formation</th>
                    <th className="px-4 py-3.5">Domaines</th>
                    <th className="px-4 py-3.5">Statut &amp; Étiquettes</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Dossier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAF7]">
                  {filteredApplications.map((app) => {
                    const statusMeta =
                      STATUS_BADGE_MAP[app.status] ?? STATUS_BADGE_MAP.nouvelle;
                    const flags = resolveApplicationFlags(app);
                    return (
                      <tr key={app.id} className="hover:bg-[#FBF9FE]">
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
                        <td className="px-4 py-3.5 align-top max-w-xs">
                          <p className="text-xs text-[#2A1650] line-clamp-2">
                            {(app.domains ?? []).join(", ") || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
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
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-[#6B6577] whitespace-nowrap">
                          {new Date(app.created_at).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-4 py-3.5 align-top text-right">
                          <Button asChild size="sm" variant="secondary">
                            <Link href={`/admin/candidats/${app.id}`}>
                              Ouvrir
                            </Link>
                          </Button>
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
    </div>
  );
}
