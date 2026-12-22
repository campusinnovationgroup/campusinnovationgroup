"use client";

import React from "react";
import Link from "next/link";
import type { UseFormReturn } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import type {
  FullApplicationFormValues,
  FullApplicationInput,
} from "@/lib/validation";

interface WizardReviewStepProps {
  form: UseFormReturn<FullApplicationFormValues, unknown, FullApplicationInput>;
  onJumpToStep: (stepIndex: number) => void;
  skippedSteps: string[];
  turnstileSiteKey?: string;
}

export function WizardReviewStep({
  form,
  onJumpToStep,
  skippedSteps,
  turnstileSiteKey,
}: WizardReviewStepProps) {
  const values = form.watch();
  const { errors } = form.formState;

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#6B6577]">
        Relisez les éléments essentiels de votre candidature avant de la
        transmettre. Vous pouvez modifier n&apos;importe quelle étape.
      </p>

      <div className="space-y-4">
        <div className="rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-semibold text-[#2A1650]">
              1. Identité académique
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStep(0)}
              className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
            >
              Modifier
            </button>
          </div>
          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">Nom et prénoms</dt>
              <dd className="break-words font-medium text-[#2A1650]">
                {values.full_name || "—"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">E-mail / Téléphone</dt>
              <dd className="break-all font-medium text-[#2A1650]">
                {values.email || "—"} · {values.phone || "—"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">Établissement</dt>
              <dd className="break-words font-medium text-[#2A1650]">
                {values.faculty} — {values.university}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">Filière et niveau</dt>
              <dd className="break-words font-medium text-[#2A1650]">
                {values.field_of_study} ({values.study_level}, {values.academic_year})
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-semibold text-[#2A1650]">
              2. Candidature au bootcamp
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStep(1)}
              className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
            >
              Modifier
            </button>
          </div>
          <dl className="mt-2 space-y-2 text-sm">
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">
                Disponibilité 3 jours / Participation
              </dt>
              <dd className="break-words font-medium text-[#2A1650]">
                {values.available_all_three_days} ·{" "}
                {values.participation_mode === "avec_idee"
                  ? "Avec une idée"
                  : "Sans idée précise"}{" "}
                ·{" "}
                {values.team_status === "en_equipe"
                  ? `En équipe (${values.team_members_names})`
                  : "Seul(e)"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">Domaines sélectionnés</dt>
              <dd className="break-words font-medium text-[#2A1650]">
                {values.domains.join(", ") || "—"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">Problème à résoudre</dt>
              <dd className="break-words text-[#2A1650]">
                {values.problem_statement || "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[14px] border border-[#E5DFF0] bg-white p-4 sm:p-5">
          <h3 className="font-serif text-base font-semibold text-[#2A1650]">
            Étapes facultatives (Sections 2 à 6)
          </h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs sm:text-sm">
            {[
              { key: "section2", label: "Étape 3 — Parcours entrepreneurial", idx: 2 },
              { key: "section3", label: "Étape 4 — Diagnostic écosystème", idx: 3 },
              { key: "section4", label: "Étape 5 — Vision de CIG", idx: 4 },
              { key: "section5_6", label: "Étape 6 — Engagement Fellows & ambition", idx: 5 },
            ].map((item) => {
              const skipped = skippedSteps.includes(item.key);
              return (
                <div
                  key={item.key}
                  className="flex min-h-[48px] items-center justify-between gap-2 rounded-[10px] border border-[#EFEAF7] px-3 py-2"
                >
                  <span className="min-w-0 break-words text-[#2A1650]">
                    {item.label}{" "}
                    <span className="text-xs text-[#6B6577]">
                      ({skipped ? "passée" : "renseignée ou ouverte"})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToStep(item.idx)}
                    className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
                  >
                    Ouvrir
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Champ honeypot anti-bot invisible */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website_hp">Ne pas remplir ce champ</label>
        <input
          id="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...form.register("honeypot")}
        />
      </div>

      {/* Consentements */}
      <div className="space-y-4 rounded-[14px] border border-[#DDD2F2] bg-[#F6F4FA] p-4 sm:p-5">
        <label
          htmlFor="consent_privacy"
          className="flex min-h-[48px] items-start gap-3 text-sm text-[#2A1650] cursor-pointer"
        >
          <Checkbox
            id="consent_privacy"
            checked={Boolean(values.consent_privacy)}
            onCheckedChange={(checked) =>
              form.setValue("consent_privacy", checked === true, {
                shouldValidate: true,
              })
            }
            className="mt-0.5"
          />
          <span className="min-w-0 break-words leading-relaxed">
            J&apos;accepte que mes données personnelles soient collectées et
            traitées par Campus Innovation Group dans le cadre de la sélection et
            de l&apos;organisation du programme, conformément à la{" "}
            <Link
              href="/confidentialite"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-1 font-medium text-[#6F42B8] underline underline-offset-2"
            >
              politique de confidentialité
            </Link>
            . <span className="text-[#B91C1C]">*</span>
          </span>
        </label>
        {errors.consent_privacy && (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {errors.consent_privacy.message}
          </p>
        )}

        <label
          htmlFor="consent_second_edition"
          className="flex min-h-[48px] items-start gap-3 text-sm text-[#2A1650] cursor-pointer"
        >
          <Checkbox
            id="consent_second_edition"
            checked={Boolean(values.consent_second_edition)}
            onCheckedChange={(checked) =>
              form.setValue("consent_second_edition", checked === true)
            }
            className="mt-0.5"
          />
          <span className="min-w-0 break-words leading-relaxed text-[#6B6577]">
            J&apos;accepte d&apos;être recontacté(e) par Campus Innovation Group
            lors du lancement de la 2e édition et des activités de la communauté
            (facultatif).
          </span>
        </label>
      </div>

      <TurnstileWidget
        siteKey={turnstileSiteKey}
        onTokenChange={(token) =>
          form.setValue("turnstile_token", token, { shouldValidate: true })
        }
      />
    </div>
  );
}
