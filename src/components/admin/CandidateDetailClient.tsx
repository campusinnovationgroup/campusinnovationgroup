"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Mail,
  Save,
  Trash2,
} from "lucide-react";
import {
  ADMIN_TAGS,
  APPLICATION_STATUS_OPTIONS,
  QUESTION_LABELS,
  type AdminTag,
  type ApplicationStatus,
} from "@/lib/form-options";
import { getDecisionTemplate } from "@/lib/decision-templates";
import type { ApplicationRow, EmailLogRow } from "@/lib/types";
import { resolveApplicationFlags } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface CandidateDetailClientProps {
  application: ApplicationRow;
  emailLogs: EmailLogRow[];
}

function QuestionBlock({
  label,
  value,
}: {
  label: string;
  value?: string | string[] | null;
}) {
  const formatted = Array.isArray(value)
    ? value.filter(Boolean).join(" · ")
    : (value ?? "").trim();

  if (!formatted) return null;

  return (
    <div className="space-y-1 border-b border-[#EFEAF7] pb-3.5 last:border-b-0 last:pb-0">
      <dt className="text-xs font-medium text-[#6B6577]">{label}</dt>
      <dd className="whitespace-pre-line break-words text-sm text-[#2A1650]">
        {formatted}
      </dd>
    </div>
  );
}

export function CandidateDetailClient({
  application,
  emailLogs: initialLogs,
}: CandidateDetailClientProps) {
  const router = useRouter();
  const [status, setStatus] = useState<ApplicationStatus>(application.status);
  const [tags, setTags] = useState<AdminTag[]>(application.admin_tags ?? []);
  const [internalNotes, setInternalNotes] = useState(
    application.internal_notes ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const initialTemplate = getDecisionTemplate(
    application.status,
    application.full_name
  );
  const [templateKey, setTemplateKey] = useState<string>(initialTemplate.key);
  const [emailSubject, setEmailSubject] = useState(initialTemplate.subject);
  const [emailBody, setEmailBody] = useState(initialTemplate.body);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailLogs, setEmailLogs] = useState<EmailLogRow[]>(initialLogs);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const toggleTag = (tag: AdminTag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSaveEvaluation = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const response = await fetch(`/api/admin/applications/${application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          admin_tags: tags,
          internal_notes: internalNotes,
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setSaveError(
          payload.error || "Impossible d'enregistrer les modifications."
        );
        return;
      }
      setSaveMessage("Dossier mis à jour et journalisé.");
    } catch {
      setSaveError("Erreur réseau lors de la sauvegarde.");
    } finally {
      setSaving(false);
    }
  };

  const handleTemplateChange = (nextKey: string) => {
    setTemplateKey(nextKey);
    const tpl = getDecisionTemplate(
      nextKey as ApplicationStatus | "custom",
      application.full_name
    );
    setEmailSubject(tpl.subject);
    setEmailBody(tpl.body);
  };

  const handleSendDecisionEmail = async () => {
    setSendingEmail(true);
    setEmailError(null);
    setEmailFeedback(null);

    try {
      const response = await fetch(
        `/api/admin/applications/${application.id}/email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subject: emailSubject,
            body: emailBody,
            decision_status: templateKey,
          }),
        }
      );

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        simulated?: boolean;
      };

      if (!response.ok || !payload.ok) {
        setEmailError(payload.error || "Échec de l'envoi.");
        setConfirmOpen(false);
        return;
      }

      setConfirmOpen(false);
      setEmailFeedback(
        payload.simulated
          ? "Envoi simulé en environnement local (RESEND_API_KEY absente)."
          : `E-mail envoyé à ${application.email}.`
      );
      setEmailLogs((prev) => [
        {
          id: `temp-${Date.now()}`,
          created_at: new Date().toISOString(),
          application_id: application.id,
          sent_by_email: "Session actuelle",
          recipient_email: application.email,
          subject: emailSubject,
          body_preview: emailBody.slice(0, 200),
          decision_status: templateKey,
          provider_message_id: null,
        },
        ...prev,
      ]);
    } catch {
      setEmailError("Erreur lors de l'envoi de l'e-mail.");
      setConfirmOpen(false);
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDeleteApplication = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/admin/applications/${application.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setDeleteError(
          payload.error || "Impossible de supprimer ce dossier."
        );
        return;
      }
      setDeleteOpen(false);
      router.push("/admin");
      router.refresh();
    } catch {
      setDeleteError("Erreur réseau lors de la suppression.");
    } finally {
      setDeleting(false);
    }
  };

  const s2 = application.section2_experience ?? {};
  const s3 = application.section3_diagnostic ?? {};
  const s4 = application.section4_vision ?? {};
  const s5 = application.section5_fellows ?? {};
  const s6 = application.section6_ambition ?? {};
  const flags = resolveApplicationFlags(application);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-1.5">
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#6F42B8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour aux candidatures</span>
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650] break-words">
            {application.full_name}
          </h1>
          <p className="text-sm text-[#6B6577] break-all">
            {application.email} · {application.phone} · Reçue le{" "}
            {new Date(application.created_at).toLocaleString("fr-FR")}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {flags.wantsBootcamp && <Badge variant="purple">Bootcamp</Badge>}
            {flags.wantsFellow && (
              <Badge variant="gold">CIG Innovation Fellow</Badge>
            )}
            {tags.map((tag) => (
              <Badge key={tag} variant="neutral">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button asChild variant="outline" size="sm">
            <a href={`/api/admin/applications/${application.id}/export`}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Exporter JSON</span>
            </a>
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Supprimer</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 min-w-0 space-y-6">
          <section className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Section 1 — Identité académique
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">Sexe</dt>
                <dd className="font-medium text-[#2A1650] break-words">
                  {application.gender || "Non précisé"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">Université</dt>
                <dd className="font-medium text-[#2A1650] break-words">
                  {application.university}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">
                  Établissement / Faculté
                </dt>
                <dd className="font-medium text-[#2A1650] break-words">
                  {application.faculty}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">Filière et niveau</dt>
                <dd className="font-medium text-[#2A1650] break-words">
                  {application.field_of_study} — {application.study_level}
                  {application.academic_year
                    ? ` (${application.academic_year})`
                    : ""}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Candidature au bootcamp
            </h2>
            {!flags.wantsBootcamp ? (
              <p className="mt-3 text-sm text-[#6B6577]">
                Candidature déposée uniquement pour CIG Innovation Fellows.
              </p>
            ) : (
              <dl className="mt-4 space-y-4">
                <QuestionBlock
                  label="Disponible les trois jours"
                  value={
                    application.available_all_three_days === null ||
                    application.available_all_three_days === undefined
                      ? "—"
                      : application.available_all_three_days
                        ? "Oui"
                        : "Non"
                  }
                />
                <QuestionBlock
                  label="Mode de participation"
                  value={
                    application.participation_mode === "avec_idee"
                      ? "Je participe avec une idée"
                      : application.participation_mode === "sans_idee"
                        ? "Je participe sans idée précise"
                        : "—"
                  }
                />
                <QuestionBlock
                  label="Domaines d'intérêt"
                  value={application.domains}
                />
                <QuestionBlock
                  label="Problème à résoudre"
                  value={application.problem_statement}
                />
                {application.problem_evidence && (
                  <QuestionBlock
                    label="Qui rencontre ce problème et comment le candidat le sait"
                    value={application.problem_evidence}
                  />
                )}
                {application.solution_idea && (
                  <QuestionBlock
                    label="Idée de solution"
                    value={application.solution_idea}
                  />
                )}
                <QuestionBlock
                  label="Compétences apportées"
                  value={
                    application.skills ||
                    application.skills_list
                  }
                />
                <QuestionBlock
                  label="Motivation"
                  value={application.motivation}
                />
                <QuestionBlock
                  label="Format de candidature"
                  value={
                    application.team_status === "en_equipe"
                      ? `En équipe (${application.team_members_names})`
                      : application.team_status === "seul"
                        ? "Seul(e)"
                        : "—"
                  }
                />
                <QuestionBlock
                  label="Accepte d'être recontacté pour la 2e édition"
                  value={application.consent_second_edition ? "Oui" : "Non"}
                />
              </dl>
            )}
          </section>

          <section className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Section 2 — Expérience entrepreneuriale et projets
            </h2>
            <dl className="mt-4 space-y-4">
              <QuestionBlock label={QUESTION_LABELS.q2_1} value={s2.q2_1} />
              <QuestionBlock label={QUESTION_LABELS.q2_2} value={s2.q2_2} />
              <QuestionBlock label={QUESTION_LABELS.q2_3} value={s2.q2_3} />
              <QuestionBlock label={QUESTION_LABELS.q2_4} value={s2.q2_4} />
              <QuestionBlock label={QUESTION_LABELS.q2_5} value={s2.q2_5} />
              <QuestionBlock label={QUESTION_LABELS.q2_6} value={s2.q2_6} />
              <QuestionBlock
                label={QUESTION_LABELS.q2_6_other}
                value={s2.q2_6_other}
              />
              <QuestionBlock label={QUESTION_LABELS.q2_7} value={s2.q2_7} />
              <QuestionBlock label={QUESTION_LABELS.q2_8} value={s2.q2_8} />
              <QuestionBlock label={QUESTION_LABELS.q2_9} value={s2.q2_9} />
              {!s2.q2_1 && !s2.q2_8 && (
                <p className="text-sm text-[#6B6577]">
                  Étape passée ou non renseignée.
                </p>
              )}
            </dl>
          </section>

          <section className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Section 3 — Diagnostic de l&apos;écosystème universitaire
            </h2>
            <dl className="mt-4 space-y-4">
              <QuestionBlock label={QUESTION_LABELS.q3_1} value={s3.q3_1} />
              <QuestionBlock label={QUESTION_LABELS.q3_2} value={s3.q3_2} />
              <QuestionBlock label={QUESTION_LABELS.q3_3} value={s3.q3_3} />
              <QuestionBlock
                label={QUESTION_LABELS.q3_3_other}
                value={s3.q3_3_other}
              />
              <QuestionBlock label={QUESTION_LABELS.q3_4} value={s3.q3_4} />
              <QuestionBlock label={QUESTION_LABELS.q3_5} value={s3.q3_5} />
              <QuestionBlock label={QUESTION_LABELS.q3_6} value={s3.q3_6} />
              <QuestionBlock label={QUESTION_LABELS.q3_7} value={s3.q3_7} />
              {!s3.q3_1 && !s3.q3_2 && !(s3.q3_3?.length) && !s3.q3_4 && (
                <p className="text-sm text-[#6B6577]">
                  Étape passée ou non renseignée.
                </p>
              )}
            </dl>
          </section>

          <section className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Section 4 — Vision de Campus Innovation Group
            </h2>
            <dl className="mt-4 space-y-4">
              <QuestionBlock label={QUESTION_LABELS.q4_1} value={s4.q4_1} />
              <QuestionBlock label={QUESTION_LABELS.q4_2} value={s4.q4_2} />
              <QuestionBlock label={QUESTION_LABELS.q4_3} value={s4.q4_3} />
              <QuestionBlock label={QUESTION_LABELS.q4_4} value={s4.q4_4} />
              <QuestionBlock label={QUESTION_LABELS.q4_5} value={s4.q4_5} />
              {!s4.q4_1 && !s4.q4_2 && !(s4.q4_3?.length) && !s4.q4_4 && (
                <p className="text-sm text-[#6B6577]">
                  Étape passée ou non renseignée.
                </p>
              )}
            </dl>
          </section>

          <section className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Sections 5 &amp; 6 — Engagement Fellows &amp; Vision personnelle
            </h2>
            <dl className="mt-4 space-y-4">
              <QuestionBlock label={QUESTION_LABELS.q5_1} value={s5.q5_1} />
              <QuestionBlock label={QUESTION_LABELS.q5_2} value={s5.q5_2} />
              <QuestionBlock
                label={QUESTION_LABELS.q5_2_other}
                value={s5.q5_2_other}
              />
              <QuestionBlock label={QUESTION_LABELS.q5_3} value={s5.q5_3} />
              <QuestionBlock label={QUESTION_LABELS.q5_4} value={s5.q5_4} />
              <QuestionBlock label={QUESTION_LABELS.q5_5} value={s5.q5_5} />
              <QuestionBlock label={QUESTION_LABELS.q5_6} value={s5.q5_6} />
              <QuestionBlock
                label={QUESTION_LABELS.q5_6_other}
                value={s5.q5_6_other}
              />
              <QuestionBlock label={QUESTION_LABELS.q6_1} value={s6.q6_1} />
              <QuestionBlock label={QUESTION_LABELS.q6_2} value={s6.q6_2} />
              <QuestionBlock label={QUESTION_LABELS.q6_3} value={s6.q6_3} />
              <QuestionBlock label={QUESTION_LABELS.q6_4} value={s6.q6_4} />
              {!s5.q5_1 && !s6.q6_1 && !s6.q6_4 && (
                <p className="text-sm text-[#6B6577]">
                  Étape passée ou non renseignée.
                </p>
              )}
            </dl>
          </section>
        </div>

        <aside className="lg:col-span-4 min-w-0 space-y-6">
          <form
            onSubmit={handleSaveEvaluation}
            className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 space-y-5"
          >
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              Évaluation du dossier
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="admin-status">Statut</Label>
              <select
                id="admin-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                className="flex h-11 min-h-[44px] w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
              >
                {APPLICATION_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <Label>Étiquettes manuelles</Label>
              <p className="text-xs text-[#6B6577]">
                Attribution exclusivement manuelle par l&apos;équipe.
              </p>
              <div className="space-y-2.5">
                {ADMIN_TAGS.map((tag) => {
                  const checked = tags.includes(tag.value);
                  return (
                    <label
                      key={tag.value}
                      className="flex min-h-[44px] items-start gap-2.5 rounded-[10px] border border-[#EFEAF7] p-3 text-xs cursor-pointer hover:bg-[#FBF9FE]"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleTag(tag.value)}
                        className="mt-0.5"
                      />
                      <span className="min-w-0 break-words">
                        <strong className="block text-[#2A1650]">
                          {tag.value}
                        </strong>
                        <span className="text-[#6B6577]">{tag.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-notes">Notes internes</Label>
              <Textarea
                id="admin-notes"
                rows={4}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Observations du jury ou du comité de sélection..."
              />
            </div>

            {saveError && (
              <p role="alert" className="text-xs text-[#991B1B]">
                {saveError}
              </p>
            )}
            {saveMessage && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#065F46]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{saveMessage}</span>
              </p>
            )}

            <Button type="submit" disabled={saving} className="w-full">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Enregistrer</span>
                </>
              )}
            </Button>
          </form>

          <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-5 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
              E-mail de décision individuel
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="email-template">Modèle de réponse</Label>
              <select
                id="email-template"
                value={templateKey}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="flex h-11 min-h-[44px] w-full rounded-[10px] border border-[#D9D1E8] bg-white px-3 text-base text-[#2A1650]"
              >
                <option value="retenue">Candidature retenue</option>
                <option value="preselectionnee">Candidature présélectionnée</option>
                <option value="liste_attente">Liste d&apos;attente</option>
                <option value="refusee">Candidature non retenue</option>
                <option value="custom">Message personnalisé</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="decision-subject">Objet</Label>
              <Input
                id="decision-subject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="decision-body">Message (modifiable)</Label>
              <Textarea
                id="decision-body"
                rows={8}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
              />
            </div>

            {emailError && (
              <p role="alert" className="text-xs text-[#991B1B]">
                {emailError}
              </p>
            )}
            {emailFeedback && (
              <p className="text-xs font-medium text-[#065F46] break-all">
                {emailFeedback}
              </p>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setConfirmOpen(true)}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Préparer l&apos;envoi</span>
            </Button>

            {emailLogs.length > 0 && (
              <div className="border-t border-[#EFEAF7] pt-3 space-y-2">
                <p className="text-xs font-semibold text-[#6B6577]">
                  Messages déjà envoyés
                </p>
                <ul className="space-y-2 text-xs text-[#6B6577]">
                  {emailLogs.map((log) => (
                    <li
                      key={log.id}
                      className="rounded-lg bg-[#FBF9FE] p-2.5 border border-[#EFEAF7] break-words"
                    >
                      <p className="font-medium text-[#2A1650]">
                        {log.subject}
                      </p>
                      <p>
                        Le {new Date(log.created_at).toLocaleString("fr-FR")} par{" "}
                        {log.sent_by_email}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogTitle>Confirmer l&apos;envoi de l&apos;e-mail</DialogTitle>
          <DialogDescription>
            Vous êtes sur le point d&apos;envoyer cet e-mail uniquement à{" "}
            <strong className="break-all text-[#2A1650]">
              {application.email}
            </strong>
            .
          </DialogDescription>
          <div className="mt-4 rounded-[12px] border border-[#EFEAF7] bg-[#FBF9FE] p-3.5 text-xs text-[#2A1650] space-y-1">
            <p className="break-words">
              <strong>Objet :</strong> {emailSubject}
            </p>
            <p className="line-clamp-4 text-[#6B6577] break-words">
              {emailBody}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              disabled={sendingEmail}
              onClick={handleSendDecisionEmail}
            >
              {sendingEmail ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Envoi...</span>
                </>
              ) : (
                <span>Confirmer et envoyer</span>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogTitle>Supprimer définitivement ce dossier</DialogTitle>
          <DialogDescription>
            Cette action supprime la candidature de{" "}
            <strong className="text-[#2A1650]">{application.full_name}</strong>{" "}
            ainsi que l&apos;historique d&apos;e-mails associé (conformité
            APDP). L&apos;opération est irréversible et journalisée.
          </DialogDescription>
          {deleteError && (
            <p role="alert" className="mt-3 text-xs font-medium text-[#991B1B]">
              {deleteError}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDeleteOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={deleting}
              onClick={handleDeleteApplication}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Suppression...</span>
                </>
              ) : (
                <span>Supprimer définitivement</span>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
