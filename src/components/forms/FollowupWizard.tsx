"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
} from "lucide-react";
import {
  Q2_5_PROJECT_STAGE_OPTIONS,
  Q2_6_DIFFICULTIES_OPTIONS,
  Q3_3_OBSTACLES_OPTIONS,
  Q4_3_MISSIONS_OPTIONS,
  Q5_1_WILLINGNESS_OPTIONS,
  Q5_2_CONTRIBUTION_AREAS_OPTIONS,
  Q5_5_WEEKLY_TIME_OPTIONS,
  Q5_6_ROLES_OPTIONS,
  QUESTION_LABELS,
} from "@/lib/form-options";
import {
  followupParcoursSchema,
  followupPresenceSchema,
  followupRegardSchema,
  step2FellowModuleSchema,
} from "@/lib/validation";
import {
  getTurnstilePreSubmitError,
  resolveTurnstileSiteKey,
  TURNSTILE_WAIT_MESSAGE,
  TurnstileWidget,
  type TurnstileWidgetStatus,
} from "@/components/security/TurnstileWidget";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckboxGroupField,
  FieldWrapper,
  RadioGroupField,
} from "@/components/forms/FormFieldHelpers";
import { cn } from "@/lib/utils";

interface FollowupWizardProps {
  token: string;
  firstName: string;
  requiresPresence: boolean;
  requiresFellow: boolean;
  turnstileSiteKey?: string;
}

type StepId = "presence" | "parcours" | "regard" | "fellow";

interface WizardStep {
  id: StepId;
  title: string;
  subtitle: string;
  optional: boolean;
}

interface FormState {
  presence: {
    confirm_attendance: "Oui" | "Non" | "";
    withdrawal_reason: string;
    special_needs: string;
  };
  parcours: {
    q2_1: "Oui" | "Non" | "";
    q2_2: string;
    q2_5: string;
    q2_6: string[];
    q2_6_other: string;
  };
  regard: {
    q3_3: string[];
    q3_3_other: string;
    q4_3: string[];
    q3_change: string;
  };
  fellow: {
    q5_1: string;
    q5_2: string[];
    q5_2_other: string;
    q5_5: string;
    q5_6: string[];
    q5_6_other: string;
    q6_3: string;
  };
  honeypot: string;
  turnstile_token: string;
}

export function FollowupWizard({
  token,
  firstName,
  requiresPresence,
  requiresFellow,
  turnstileSiteKey,
}: FollowupWizardProps) {
  const steps = useMemo<WizardStep[]>(() => {
    const list: WizardStep[] = [];
    if (requiresPresence) {
      list.push({
        id: "presence",
        title: "Votre présence",
        subtitle: "Confirmation pour le bootcamp à l'ENEAM (obligatoire)",
        optional: false,
      });
    }
    list.push({
      id: "parcours",
      title: "Votre parcours",
      subtitle: "Expérience antérieure (facultatif)",
      optional: true,
    });
    list.push({
      id: "regard",
      title: "Votre regard",
      subtitle: "Priorités pour les universités et CIG (facultatif)",
      optional: true,
    });
    if (requiresFellow) {
      list.push({
        id: "fellow",
        title: "CIG Innovation Fellows",
        subtitle: "Engagement communautaire (obligatoire)",
        optional: false,
      });
    }
    return list;
  }, [requiresPresence, requiresFellow]);

  const [stepIndex, setStepIndex] = useState(0);
  const [state, setState] = useState<FormState>({
    presence: {
      confirm_attendance: "",
      withdrawal_reason: "",
      special_needs: "",
    },
    parcours: {
      q2_1: "",
      q2_2: "",
      q2_5: "",
      q2_6: [],
      q2_6_other: "",
    },
    regard: {
      q3_3: [],
      q3_3_other: "",
      q4_3: [],
      q3_change: "",
    },
    fellow: {
      q5_1: "",
      q5_2: [],
      q5_2_other: "",
      q5_5: "",
      q5_6: [],
      q5_6_other: "",
      q6_3: "",
    },
    honeypot: "",
    turnstile_token: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    done: boolean;
    withdrawn: boolean;
  }>({ done: false, withdrawn: false });
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileWidgetStatus>("idle");
  const hasTurnstileKey = Boolean(resolveTurnstileSiteKey(turnstileSiteKey));

  const handleTurnstileStatusChange = (nextStatus: TurnstileWidgetStatus) => {
    setTurnstileStatus(nextStatus);
    if (nextStatus === "ready") {
      setSubmitError((prev) => (prev === TURNSTILE_WAIT_MESSAGE ? null : prev));
    }
  };

  const safeStepIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];
  const isLastStep = safeStepIndex === steps.length - 1;
  const progressPct = Math.round(((safeStepIndex + 1) / steps.length) * 100);

  const validateCurrentStep = (): boolean => {
    setErrors({});
    if (currentStep.id === "presence") {
      const res = followupPresenceSchema.safeParse(state.presence);
      if (!res.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of res.error.issues) {
          nextErrors[String(issue.path[0] ?? "presence")] = issue.message;
        }
        setErrors(nextErrors);
        return false;
      }
      return true;
    }

    if (currentStep.id === "parcours") {
      const res = followupParcoursSchema.safeParse(state.parcours);
      if (!res.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of res.error.issues) {
          nextErrors[String(issue.path[0] ?? "parcours")] = issue.message;
        }
        setErrors(nextErrors);
        return false;
      }
      return true;
    }

    if (currentStep.id === "regard") {
      const res = followupRegardSchema.safeParse(state.regard);
      if (!res.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of res.error.issues) {
          nextErrors[String(issue.path[0] ?? "regard")] = issue.message;
        }
        setErrors(nextErrors);
        return false;
      }
      return true;
    }

    if (currentStep.id === "fellow") {
      const res = step2FellowModuleSchema.safeParse(state.fellow);
      if (!res.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of res.error.issues) {
          nextErrors[String(issue.path[0] ?? "fellow")] = issue.message;
        }
        setErrors(nextErrors);
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleSkipStep = () => {
    if (currentStep.id === "parcours") {
      setState((prev) => ({
        ...prev,
        parcours: { q2_1: "", q2_2: "", q2_5: "", q2_6: [], q2_6_other: "" },
      }));
    } else if (currentStep.id === "regard") {
      setState((prev) => ({
        ...prev,
        regard: { q3_3: [], q3_3_other: "", q4_3: [], q3_change: "" },
      }));
    }
    setErrors({});
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handlePrev = () => {
    setErrors({});
    setStepIndex((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    const preSubmitError = getTurnstilePreSubmitError(
      turnstileSiteKey,
      turnstileStatus,
      state.turnstile_token
    );
    if (preSubmitError) {
      setSubmitError(preSubmitError);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const payload: Record<string, unknown> = {
      parcours: state.parcours,
      regard: state.regard,
      honeypot: state.honeypot,
      turnstile_token: state.turnstile_token,
    };
    if (requiresPresence) {
      payload.presence = state.presence;
    }
    if (requiresFellow) {
      payload.fellow = state.fellow;
    }

    try {
      const response = await fetch(
        `/api/suite/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const resJson = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        withdrawn?: boolean;
      };

      if (!response.ok || !resJson.ok) {
        if (hasTurnstileKey) {
          setState((prev) => ({ ...prev, turnstile_token: "" }));
          setTurnstileResetKey((prev) => prev + 1);
        }
        setSubmitError(
          resJson.error || "Impossible d'enregistrer votre dossier."
        );
        return;
      }

      setSubmitted({ done: true, withdrawn: Boolean(resJson.withdrawn) });
    } catch {
      if (hasTurnstileKey) {
        setState((prev) => ({ ...prev, turnstile_token: "" }));
        setTurnstileResetKey((prev) => prev + 1);
      }
      setSubmitError("Erreur réseau lors de l'envoi. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted.done) {
    return (
      <div className="rounded-[20px] border border-[#E6DDF5] bg-white p-6 sm:p-10 shadow-[0_10px_32px_-14px_rgba(42,22,80,0.12)] space-y-5">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#065F46]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-[clamp(1.45rem,2.4vw+0.8rem,1.95rem)] font-semibold text-[#2A1650]">
          Merci, votre dossier est complet.
        </h1>
        <p className="text-sm sm:text-base text-[#4F485F] leading-relaxed">
          {submitted.withdrawn
            ? "Votre réponse (désistement) a bien été enregistrée. Ce lien personnel est maintenant désactivé."
            : "Vos réponses ont bien été enregistrées. Ce lien personnel n'est plus actif."}
        </p>
        <div className="pt-2">
          <Button asChild size="lg">
            <Link href="/">Retour à l&apos;accueil</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DFF0] bg-white px-3 py-1 text-xs font-medium text-[#6F42B8]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Environ 6 minutes</span>
        </div>
        <h1 className="font-serif text-[clamp(1.45rem,2.4vw+0.8rem,2rem)] font-semibold text-[#2A1650]">
          Bonjour {firstName}, dernière étape.
        </h1>
      </div>

      {/* Barre de progression */}
      <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-semibold text-[#6F42B8]">
            Étape {safeStepIndex + 1} sur {steps.length} — {currentStep.title}
          </span>
          <span className="tabular-nums text-[#6B6577]">{progressPct}%</span>
        </div>

        <div
          className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAF7]"
          role="progressbar"
          aria-label="Progression de la suite du dossier"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-[#6F42B8]"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>

        <ol
          className={cn(
            "mt-4 hidden md:grid gap-1.5 text-xs",
            steps.length === 4
              ? "grid-cols-4"
              : steps.length === 3
                ? "grid-cols-3"
                : "grid-cols-2"
          )}
        >
          {steps.map((step, idx) => (
            <li
              key={step.id}
              className={cn(
                "rounded-lg px-2 py-2 text-center font-medium",
                idx === safeStepIndex
                  ? "bg-[#6F42B8] text-white"
                  : idx < safeStepIndex
                    ? "bg-[#F6F4FA] text-[#2A1650]"
                    : "text-[#6B6577]"
              )}
            >
              {idx + 1}. {step.title}
            </li>
          ))}
        </ol>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[18px] border border-[#E6DDF5] bg-white p-5 sm:p-8 shadow-[0_6px_28px_-12px_rgba(42,22,80,0.09)]"
      >
        <div className="mb-6 border-b border-[#EFEAF7] pb-4">
          <h2 className="font-serif text-[clamp(1.3rem,2vw+0.7rem,1.6rem)] font-semibold text-[#2A1650]">
            {currentStep.title}
          </h2>
          <p className="mt-1 text-sm text-[#6B6577]">{currentStep.subtitle}</p>
        </div>

        {currentStep.id === "presence" && (
          <div className="space-y-6">
            <RadioGroupField
              name="confirm_attendance"
              label="Je confirme ma présence les 3 jours"
              required
              options={["Oui", "Non"]}
              value={state.presence.confirm_attendance}
              onChange={(val) =>
                setState((prev) => ({
                  ...prev,
                  presence: {
                    ...prev.presence,
                    confirm_attendance: val as "Oui" | "Non",
                  },
                }))
              }
              error={errors.confirm_attendance}
            />

            {state.presence.confirm_attendance === "Non" && (
              <FieldWrapper
                id="withdrawal_reason"
                label="Motif (le dossier sera marqué « désistement »)"
                required={false}
                charCount={{
                  current: state.presence.withdrawal_reason.length,
                  max: 200,
                }}
                error={errors.withdrawal_reason}
              >
                <Input
                  id="withdrawal_reason"
                  maxLength={200}
                  value={state.presence.withdrawal_reason}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      presence: {
                        ...prev.presence,
                        withdrawal_reason: e.target.value,
                      },
                    }))
                  }
                  placeholder="Indiquez brièvement la raison (facultatif)"
                />
              </FieldWrapper>
            )}

            <FieldWrapper
              id="special_needs"
              label="Besoins particuliers (accessibilité, alimentation…)"
              required={false}
              description="N'indiquez que ce qui est nécessaire."
              charCount={{
                current: state.presence.special_needs.length,
                max: 200,
              }}
              error={errors.special_needs}
            >
              <Textarea
                id="special_needs"
                rows={2}
                maxLength={200}
                value={state.presence.special_needs}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    presence: {
                      ...prev.presence,
                      special_needs: e.target.value,
                    },
                  }))
                }
                placeholder="Ex. accès fauteuil roulant, allergie alimentaire..."
              />
            </FieldWrapper>
          </div>
        )}

        {currentStep.id === "parcours" && (
          <div className="space-y-6">
            <RadioGroupField
              name="q2_1"
              label={QUESTION_LABELS.q2_1}
              required={false}
              options={["Oui", "Non"]}
              value={state.parcours.q2_1}
              onChange={(val) =>
                setState((prev) => ({
                  ...prev,
                  parcours: { ...prev.parcours, q2_1: val as "Oui" | "Non" },
                }))
              }
              error={errors.q2_1}
            />

            {state.parcours.q2_1 === "Oui" && (
              <>
                <FieldWrapper
                  id="q2_2"
                  label={QUESTION_LABELS.q2_2}
                  required={false}
                  charCount={{
                    current: state.parcours.q2_2.length,
                    max: 400,
                  }}
                  error={errors.q2_2}
                >
                  <Textarea
                    id="q2_2"
                    rows={3}
                    maxLength={400}
                    value={state.parcours.q2_2}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        parcours: { ...prev.parcours, q2_2: e.target.value },
                      }))
                    }
                    placeholder="Décrivez brièvement ce projet..."
                  />
                </FieldWrapper>

                <RadioGroupField
                  name="q2_5"
                  label={QUESTION_LABELS.q2_5}
                  required={false}
                  options={Q2_5_PROJECT_STAGE_OPTIONS}
                  value={state.parcours.q2_5}
                  onChange={(val) =>
                    setState((prev) => ({
                      ...prev,
                      parcours: { ...prev.parcours, q2_5: val },
                    }))
                  }
                  error={errors.q2_5}
                />

                <CheckboxGroupField
                  name="q2_6"
                  label={QUESTION_LABELS.q2_6}
                  required={false}
                  hint="Choisissez jusqu'à 3 difficultés maximum."
                  maxSelections={3}
                  options={Q2_6_DIFFICULTIES_OPTIONS}
                  values={state.parcours.q2_6}
                  onChange={(next) =>
                    setState((prev) => ({
                      ...prev,
                      parcours: { ...prev.parcours, q2_6: next },
                    }))
                  }
                  error={errors.q2_6}
                />

                {state.parcours.q2_6.includes("Autres") && (
                  <FieldWrapper
                    id="q2_6_other"
                    label={QUESTION_LABELS.q2_6_other}
                    required={false}
                    charCount={{
                      current: state.parcours.q2_6_other.length,
                      max: 300,
                    }}
                    error={errors.q2_6_other}
                  >
                    <Input
                      id="q2_6_other"
                      maxLength={300}
                      value={state.parcours.q2_6_other}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          parcours: {
                            ...prev.parcours,
                            q2_6_other: e.target.value,
                          },
                        }))
                      }
                    />
                  </FieldWrapper>
                )}
              </>
            )}
          </div>
        )}

        {currentStep.id === "regard" && (
          <div className="space-y-6">
            <CheckboxGroupField
              name="q3_3"
              label={QUESTION_LABELS.q3_3}
              required={false}
              hint="Choisissez jusqu'à 3 obstacles maximum."
              maxSelections={3}
              options={Q3_3_OBSTACLES_OPTIONS}
              values={state.regard.q3_3}
              onChange={(next) =>
                setState((prev) => ({
                  ...prev,
                  regard: { ...prev.regard, q3_3: next },
                }))
              }
              error={errors.q3_3}
            />

            {state.regard.q3_3.includes("Autres") && (
              <FieldWrapper
                id="q3_3_other"
                label={QUESTION_LABELS.q3_3_other}
                required={false}
                charCount={{
                  current: state.regard.q3_3_other.length,
                  max: 300,
                }}
                error={errors.q3_3_other}
              >
                <Input
                  id="q3_3_other"
                  maxLength={300}
                  value={state.regard.q3_3_other}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      regard: { ...prev.regard, q3_3_other: e.target.value },
                    }))
                  }
                />
              </FieldWrapper>
            )}

            <CheckboxGroupField
              name="q4_3"
              label={QUESTION_LABELS.q4_3}
              required={false}
              hint="Choisissez jusqu'à 3 missions maximum."
              maxSelections={3}
              options={Q4_3_MISSIONS_OPTIONS}
              values={state.regard.q4_3}
              onChange={(next) =>
                setState((prev) => ({
                  ...prev,
                  regard: { ...prev.regard, q4_3: next },
                }))
              }
              error={errors.q4_3}
            />

            <FieldWrapper
              id="q3_change"
              label="Si tu pouvais changer UNE chose dans ton université, laquelle ?"
              required={false}
              charCount={{
                current: state.regard.q3_change.length,
                max: 300,
              }}
              error={errors.q3_change}
            >
              <Textarea
                id="q3_change"
                rows={3}
                maxLength={300}
                value={state.regard.q3_change}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    regard: { ...prev.regard, q3_change: e.target.value },
                  }))
                }
                placeholder="Votre proposition..."
              />
            </FieldWrapper>
          </div>
        )}

        {currentStep.id === "fellow" && (
          <div className="space-y-6">
            <RadioGroupField
              name="q5_1"
              label={`1. ${QUESTION_LABELS.q5_1}`}
              required
              options={Q5_1_WILLINGNESS_OPTIONS}
              value={state.fellow.q5_1}
              onChange={(val) =>
                setState((prev) => ({
                  ...prev,
                  fellow: { ...prev.fellow, q5_1: val },
                }))
              }
              error={errors.q5_1}
            />

            <CheckboxGroupField
              name="q5_2"
              label={`2. ${QUESTION_LABELS.q5_2}`}
              required
              hint="Choisissez jusqu'à 3 domaines maximum."
              maxSelections={3}
              options={Q5_2_CONTRIBUTION_AREAS_OPTIONS}
              values={state.fellow.q5_2}
              onChange={(next) =>
                setState((prev) => ({
                  ...prev,
                  fellow: { ...prev.fellow, q5_2: next },
                }))
              }
              error={errors.q5_2}
            />

            {state.fellow.q5_2.includes("Autres") && (
              <FieldWrapper
                id="q5_2_other"
                label={QUESTION_LABELS.q5_2_other}
                required
                error={errors.q5_2_other}
              >
                <Input
                  id="q5_2_other"
                  maxLength={300}
                  value={state.fellow.q5_2_other}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      fellow: { ...prev.fellow, q5_2_other: e.target.value },
                    }))
                  }
                />
              </FieldWrapper>
            )}

            <RadioGroupField
              name="q5_5"
              label={`3. ${QUESTION_LABELS.q5_5}`}
              required
              options={Q5_5_WEEKLY_TIME_OPTIONS}
              value={state.fellow.q5_5}
              onChange={(val) =>
                setState((prev) => ({
                  ...prev,
                  fellow: { ...prev.fellow, q5_5: val },
                }))
              }
              error={errors.q5_5}
            />

            <CheckboxGroupField
              name="q5_6"
              label={`4. ${QUESTION_LABELS.q5_6}`}
              required
              hint="Choisissez jusqu'à 2 rôles maximum."
              maxSelections={2}
              options={Q5_6_ROLES_OPTIONS}
              values={state.fellow.q5_6}
              onChange={(next) =>
                setState((prev) => ({
                  ...prev,
                  fellow: { ...prev.fellow, q5_6: next },
                }))
              }
              error={errors.q5_6}
            />

            {state.fellow.q5_6.includes("Autre") && (
              <FieldWrapper
                id="q5_6_other"
                label={QUESTION_LABELS.q5_6_other}
                required
                error={errors.q5_6_other}
              >
                <Input
                  id="q5_6_other"
                  maxLength={300}
                  value={state.fellow.q5_6_other}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      fellow: { ...prev.fellow, q5_6_other: e.target.value },
                    }))
                  }
                />
              </FieldWrapper>
            )}

            <FieldWrapper
              id="q6_3"
              label="5. Qu'aimerais-tu accomplir avec CIG ?"
              required
              charCount={{ current: state.fellow.q6_3.length, max: 300 }}
              error={errors.q6_3}
            >
              <Textarea
                id="q6_3"
                rows={3}
                maxLength={300}
                value={state.fellow.q6_3}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    fellow: { ...prev.fellow, q6_3: e.target.value },
                  }))
                }
              />
            </FieldWrapper>
          </div>
        )}

        {/* Honeypot anti-bot & Turnstile sur l'étape finale */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="suite_hp">Ne pas remplir ce champ</label>
          <input
            id="suite_hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={state.honeypot}
            onChange={(e) =>
              setState((prev) => ({ ...prev, honeypot: e.target.value }))
            }
          />
        </div>

        {isLastStep && (
          <div className="mt-6">
            <TurnstileWidget
              siteKey={turnstileSiteKey}
              resetKey={turnstileResetKey}
              onStatusChange={handleTurnstileStatusChange}
              onTokenChange={(t) =>
                setState((prev) => ({ ...prev, turnstile_token: t }))
              }
            />
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="mt-6 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            {submitError}
          </div>
        )}

        {/* Barre d'actions collante en bas sur mobile */}
        <div
          id="suite-sticky-actions"
          className="sticky bottom-0 z-40 -mx-5 mt-8 flex flex-wrap items-center justify-between gap-2.5 rounded-b-[18px] border-t border-[#EFEAF7] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0"
        >
          <div>
            {safeStepIndex > 0 && (
              <Button
                key="btn-suite-prev"
                type="button"
                variant="secondary"
                onClick={handlePrev}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Précédent</span>
              </Button>
            )}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2.5">
            {currentStep.optional && !isLastStep && (
              <Button
                key="btn-suite-skip"
                type="button"
                variant="ghost"
                onClick={handleSkipStep}
              >
                Passer cette étape
              </Button>
            )}

            {!isLastStep ? (
              <Button
                key="btn-suite-next"
                type="button"
                onClick={handleNext}
              >
                <span>Suivant</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                key="btn-suite-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Envoi...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Envoyer la suite de mon dossier</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
