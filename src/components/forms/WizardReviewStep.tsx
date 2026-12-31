"use client";

import React from "react";
import Link from "next/link";
import type { UseFormReturn } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  TurnstileWidget,
  type TurnstileWidgetStatus,
} from "@/components/security/TurnstileWidget";
import type {
  ShortApplicationFormValues,
  ShortApplicationInput,
} from "@/lib/validation";

interface WizardReviewStepProps {
  form: UseFormReturn<ShortApplicationFormValues, unknown, ShortApplicationInput>;
  onJumpToStepId: (stepId: "identity" | "bootcamp" | "fellow") => void;
  focusFellow: boolean;
  turnstileSiteKey?: string;
  turnstileResetKey?: number;
  onTurnstileStatusChange?: (status: TurnstileWidgetStatus) => void;
}

export function WizardReviewStep({
  form,
  onJumpToStepId,
  focusFellow,
  turnstileSiteKey,
  turnstileResetKey = 0,
  onTurnstileStatusChange,
}: WizardReviewStepProps) {
  const values = form.watch();
  const { errors } = form.formState;

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#6B6577]">
        Relisez vos informations avant d&apos;envoyer votre candidature. Vous
        pouvez modifier chaque étape en un clic.
      </p>

      <div className="space-y-4">
        <div className="rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-semibold text-[#2A1650]">
              1. Vous
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStepId("identity")}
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
                {values.faculty || "ENEAM"} — ENEAM
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-[#6B6577]">Filière et niveau</dt>
              <dd className="break-words font-medium text-[#2A1650]">
                {values.field_of_study} ({values.study_level})
                {values.gender ? ` · ${values.gender}` : ""}
              </dd>
            </div>
          </dl>
        </div>

        {values.wants_bootcamp && (
          <div className="rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                Candidature au bootcamp
              </h3>
              <button
                type="button"
                onClick={() => onJumpToStepId("bootcamp")}
                className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
              >
                Modifier
              </button>
            </div>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">
                  Disponibilité 3 jours / Mode / Équipe
                </dt>
                <dd className="break-words font-medium text-[#2A1650]">
                  {values.available_all_three_days || "—"} ·{" "}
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
                  {(values.domains ?? []).join(", ") || "—"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">Compétences</dt>
                <dd className="break-words font-medium text-[#2A1650]">
                  {(values.skills_list ?? []).join(", ") || "—"}
                  {values.skills_list?.includes("Autres") && values.skills_other
                    ? ` (${values.skills_other})`
                    : ""}
                </dd>
              </div>
              {values.problem_statement && (
                <div className="min-w-0">
                  <dt className="text-xs text-[#6B6577]">Problème à résoudre</dt>
                  <dd className="break-words text-[#2A1650]">
                    {values.problem_statement}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {focusFellow && (
          <div className="rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                CIG Innovation Fellows
              </h3>
              <button
                type="button"
                onClick={() => onJumpToStepId("fellow")}
                className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#6F42B8] hover:underline cursor-pointer"
              >
                Modifier
              </button>
            </div>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">Engagement &amp; temps</dt>
                <dd className="break-words font-medium text-[#2A1650]">
                  {values.fellow?.q5_1 || "—"} · {values.fellow?.q5_5 || "—"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-[#6B6577]">
                  Domaines de contribution &amp; rôles
                </dt>
                <dd className="break-words text-[#2A1650]">
                  {(values.fellow?.q5_2 ?? []).join(", ") || "—"} —{" "}
                  {(values.fellow?.q5_6 ?? []).join(", ") || "—"}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {/* Case facultative Fellow pour les candidats arrivant par le bootcamp */}
      {!focusFellow && (
        <div className="rounded-[14px] border border-[#E5DFF0] bg-white p-4 sm:p-5">
          <label
            htmlFor="wants_fellow"
            className="flex min-h-[44px] items-start gap-3 text-sm text-[#2A1650] cursor-pointer"
          >
            <Checkbox
              id="wants_fellow"
              checked={Boolean(values.wants_fellow)}
              onCheckedChange={(checked) =>
                form.setValue("wants_fellow", checked === true, {
                  shouldValidate: true,
                })
              }
              className="mt-0.5"
            />
            <span className="min-w-0 break-words leading-relaxed">
              <strong className="font-medium text-[#2A1650]">
                Je souhaite aussi devenir CIG Innovation Fellow
              </strong>
              <span className="block text-xs text-[#6B6577] mt-0.5">
                Facultatif — engagez-vous dans l&apos;organisation et la
                communauté universitaire.
              </span>
            </span>
          </label>
        </div>
      )}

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
            traitées par Campus Innovation Group conformément à la{" "}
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
            J&apos;accepte d&apos;être recontacté(e) pour la 2e édition
            (facultatif).
          </span>
        </label>
      </div>

      <TurnstileWidget
        siteKey={turnstileSiteKey}
        resetKey={turnstileResetKey}
        onStatusChange={onTurnstileStatusChange}
        onTokenChange={(token) =>
          form.setValue("turnstile_token", token, { shouldValidate: true })
        }
      />
    </div>
  );
}
