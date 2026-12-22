"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { m } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { MOTION_EASE, MOTION_DISTANCE } from "@/lib/motion";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { siteConfig } from "@/config/site";
import {
  APPLICATION_DOMAINS,
  GENDER_OPTIONS,
  PARTICIPATION_MODES,
  STUDY_LEVEL_OPTIONS,
  TEAM_STATUS_OPTIONS,
} from "@/lib/form-options";
import {
  fullApplicationSchema,
  step1IdentitySchema,
  step2BootcampSchema,
  step3ExperienceSchema,
  step4DiagnosticSchema,
  step5VisionSchema,
  step6FellowsAmbitionSchema,
  type FullApplicationFormValues,
  type FullApplicationInput,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckboxGroupField,
  FieldWrapper,
  RadioGroupField,
} from "@/components/forms/FormFieldHelpers";
import {
  Step3Experience,
  Step4Diagnostic,
  Step5Vision,
  Step6FellowsAmbition,
} from "@/components/forms/WizardSteps3To6";
import { WizardReviewStep } from "@/components/forms/WizardReviewStep";
import { cn } from "@/lib/utils";

const DRAFT_STORAGE_KEY = "cig_application_draft_v1";

const STEPS = [
  { id: "identity", title: "Identité", subtitle: "Profil académique (obligatoire)" },
  { id: "bootcamp", title: "Bootcamp", subtitle: "Votre candidature au bootcamp (obligatoire)" },
  { id: "section2", title: "Parcours", subtitle: "Expérience entrepreneuriale (facultatif)" },
  { id: "section3", title: "Écosystème", subtitle: "Diagnostic universitaire (facultatif)" },
  { id: "section4", title: "Vision CIG", subtitle: "Compréhension du projet (facultatif)" },
  { id: "section5_6", title: "Fellows & ambition", subtitle: "Engagement et vision personnelle (facultatif)" },
  { id: "review", title: "Envoi", subtitle: "Récapitulatif et consentement" },
] as const;

const DEFAULT_VALUES: FullApplicationFormValues = {
  full_name: "",
  gender: "",
  email: "",
  phone: "",
  university: "Université d'Abomey-Calavi (UAC)",
  faculty: "ENEAM",
  field_of_study: "",
  study_level: "",
  academic_year: siteConfig.dates.academicYearDefault,
  available_all_three_days: "",
  participation_mode: "",
  domains: [],
  problem_statement: "",
  problem_evidence: "",
  solution_idea: "",
  skills: "",
  motivation: "",
  team_status: "",
  team_members_names: "",
  section2: {
    q2_1: "",
    q2_2: "",
    q2_3: "",
    q2_4: "",
    q2_5: "",
    q2_6: [],
    q2_6_other: "",
    q2_7: "",
    q2_8: "",
    q2_9: "",
  },
  section3: {
    q3_1: "",
    q3_2: "",
    q3_3: [],
    q3_3_other: "",
    q3_4: "",
    q3_5: "",
    q3_6: "",
    q3_7: "",
  },
  section4: {
    q4_1: "",
    q4_2: "",
    q4_3: [],
    q4_4: "",
    q4_5: "",
  },
  section5_6: {
    q5_1: "",
    q5_2: [],
    q5_2_other: "",
    q5_3: "",
    q5_4: "",
    q5_5: "",
    q5_6: [],
    q5_6_other: "",
    q6_1: "",
    q6_2: "",
    q6_3: "",
    q6_4: "",
  },
  consent_privacy: false,
  consent_second_edition: false,
  skipped_sections: [],
  honeypot: "",
  turnstile_token: "",
};

interface ApplicationWizardProps {
  focusFellow?: boolean;
  turnstileSiteKey?: string;
}

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function focusFieldByKey(fieldKey: string) {
  window.setTimeout(() => {
    const candidateIds = [fieldKey];
    if (fieldKey === "gender") candidateIds.push("gender-Femme");
    if (fieldKey === "available_all_three_days")
      candidateIds.push("available_all_three_days-Oui");
    if (fieldKey === "participation_mode")
      candidateIds.push("participation_mode-avec_idee");
    if (fieldKey === "team_status") candidateIds.push("team_status-seul");
    if (fieldKey === "domains") {
      candidateIds.push(
        `domains-${APPLICATION_DOMAINS[0].replace(/[^a-zA-Z0-9]/g, "_")}`
      );
    }

    for (const id of candidateIds) {
      const el = document.getElementById(id);
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: getScrollBehavior(), block: "center" });
        return;
      }
    }

    const fallback = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (fallback) {
      fallback.focus({ preventScroll: true });
      fallback.scrollIntoView({ behavior: getScrollBehavior(), block: "center" });
    }
  }, 30);
}

export function ApplicationWizard({
  focusFellow = false,
  turnstileSiteKey,
}: ApplicationWizardProps) {
  const router = useRouter();
  const { isReduced } = useMotionPreferences();
  const [stepIndex, setStepIndex] = useState(0);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [skippedSteps, setSkippedSteps] = useState<string[]>([]);
  const [draftRestored, setDraftRestored] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm<
    FullApplicationFormValues,
    unknown,
    FullApplicationInput
  >({
    resolver: zodResolver(fullApplicationSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<FullApplicationFormValues> & {
        _stepIndex?: number;
        _skippedSteps?: string[];
      };

      const { _stepIndex, _skippedSteps, ...rest } = parsed;

      form.reset({
        ...DEFAULT_VALUES,
        ...rest,
        full_name: "",
        email: "",
        phone: "",
        gender: "",
        consent_privacy: false,
        turnstile_token: "",
        honeypot: "",
      });

      setDraftRestored(true);
      // Conserve l'étape 0 par sécurité afin que le candidat ressaisisse son identité effacée du brouillon
      void _stepIndex;
      if (Array.isArray(_skippedSteps)) {
        setSkippedSteps(_skippedSteps);
      }
    } catch {
      // Ignore les brouillons corrompus
    }
  }, [form]);

  useEffect(() => {
    const subscription = form.watch((value, info) => {
      // Supprime immédiatement l'erreur d'un champ lorsqu'il est modifié afin
      // d'éviter tout décalage vertical au moment du clic/tap sur le champ suivant.
      if (info?.name) {
        form.clearErrors(info.name);
      }

      try {
        const safeDraft = {
          university: value.university,
          faculty: value.faculty,
          field_of_study: value.field_of_study,
          study_level: value.study_level,
          academic_year: value.academic_year,
          available_all_three_days: value.available_all_three_days,
          participation_mode: value.participation_mode,
          domains: value.domains,
          problem_statement: value.problem_statement,
          problem_evidence: value.problem_evidence,
          solution_idea: value.solution_idea,
          skills: value.skills,
          motivation: value.motivation,
          team_status: value.team_status,
          team_members_names: value.team_members_names,
          section2: value.section2,
          section3: value.section3,
          section4: value.section4,
          section5_6: value.section5_6,
          _stepIndex: stepIndex,
          _skippedSteps: skippedSteps,
        };
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(safeDraft));
      } catch {
        // Quota localStorage indisponible
      }
    });
    return () => subscription.unsubscribe();
  }, [form, stepIndex, skippedSteps]);

  const clearDraft = () => {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    form.reset(DEFAULT_VALUES);
    setSkippedSteps([]);
    setStepIndex(0);
    setDraftRestored(false);
  };

  const validateCurrentStep = async (): Promise<boolean> => {
    const values = form.getValues();
    form.clearErrors();

    if (stepIndex === 0) {
      const result = step1IdentitySchema.safeParse({
        full_name: values.full_name,
        gender: values.gender,
        email: values.email,
        phone: values.phone,
        university: values.university,
        faculty: values.faculty,
        field_of_study: values.field_of_study,
        study_level: values.study_level,
        academic_year: values.academic_year,
      });
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0] as keyof FullApplicationFormValues;
          form.setError(field, { message: issue.message });
        }
        const firstField = String(result.error.issues[0]?.path[0] ?? "");
        if (firstField) focusFieldByKey(firstField);
        return false;
      }
      return true;
    }

    if (stepIndex === 1) {
      const result = step2BootcampSchema.safeParse({
        available_all_three_days: values.available_all_three_days,
        participation_mode: values.participation_mode,
        domains: values.domains,
        problem_statement: values.problem_statement,
        problem_evidence: values.problem_evidence,
        solution_idea: values.solution_idea,
        skills: values.skills,
        motivation: values.motivation,
        team_status: values.team_status,
        team_members_names: values.team_members_names,
      });
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0] as keyof FullApplicationFormValues;
          form.setError(field, { message: issue.message });
        }
        const firstField = String(result.error.issues[0]?.path[0] ?? "");
        if (firstField) focusFieldByKey(firstField);
        return false;
      }
      return true;
    }

    if (stepIndex === 2) {
      const res = step3ExperienceSchema.safeParse(values.section2);
      if (!res.success) {
        for (const issue of res.error.issues) {
          form.setError(
            `section2.${String(issue.path[0])}` as keyof FullApplicationFormValues,
            { message: issue.message }
          );
        }
        const firstSubKey = String(res.error.issues[0]?.path[0] ?? "");
        if (firstSubKey) focusFieldByKey(firstSubKey);
        return false;
      }
      return true;
    }

    if (stepIndex === 3) {
      const res = step4DiagnosticSchema.safeParse(values.section3);
      if (!res.success) {
        for (const issue of res.error.issues) {
          form.setError(
            `section3.${String(issue.path[0])}` as keyof FullApplicationFormValues,
            { message: issue.message }
          );
        }
        const firstSubKey = String(res.error.issues[0]?.path[0] ?? "");
        if (firstSubKey) focusFieldByKey(firstSubKey);
        return false;
      }
      return true;
    }

    if (stepIndex === 4) {
      const res = step5VisionSchema.safeParse(values.section4);
      if (!res.success) {
        for (const issue of res.error.issues) {
          form.setError(
            `section4.${String(issue.path[0])}` as keyof FullApplicationFormValues,
            { message: issue.message }
          );
        }
        const firstSubKey = String(res.error.issues[0]?.path[0] ?? "");
        if (firstSubKey) focusFieldByKey(firstSubKey);
        return false;
      }
      return true;
    }

    if (stepIndex === 5) {
      const res = step6FellowsAmbitionSchema.safeParse(values.section5_6);
      if (!res.success) {
        for (const issue of res.error.issues) {
          form.setError(
            `section5_6.${String(issue.path[0])}` as keyof FullApplicationFormValues,
            { message: issue.message }
          );
        }
        const firstSubKey = String(res.error.issues[0]?.path[0] ?? "");
        if (firstSubKey) focusFieldByKey(firstSubKey);
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = async () => {
    const valid = await validateCurrentStep();
    if (!valid) return;

    const currentId = STEPS[stepIndex].id;
    setSkippedSteps((prev) => prev.filter((item) => item !== currentId));
    setStepDirection(1);
    setStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  };

  const handleSkipOptionalStep = () => {
    const currentId = STEPS[stepIndex].id;
    setSkippedSteps((prev) =>
      prev.includes(currentId) ? prev : [...prev, currentId]
    );
    setStepDirection(1);
    setStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  };

  const handlePrev = () => {
    setStepDirection(-1);
    setStepIndex((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      setSubmitError(null);
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            skipped_sections: skippedSteps,
          }),
        });

        const payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
        };

        if (!response.ok || !payload.ok) {
          setSubmitError(
            payload.error ||
              "L'envoi n'a pas abouti. Veuillez vérifier vos réponses et réessayer."
          );
          return;
        }

        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        setSubmitSuccess(true);
        window.setTimeout(() => {
          router.push("/postuler/confirmation");
        }, isReduced ? 60 : 280);
      } catch {
        setSubmitError(
          "Impossible de joindre le serveur. Vérifiez votre connexion Internet et réessayez."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    (invalidErrors) => {
      const firstKey = Object.keys(invalidErrors)[0];
      if (firstKey) {
        focusFieldByKey(firstKey);
      }
    }
  );

  const currentStep = STEPS[stepIndex];
  const progressPct = Math.round(((stepIndex + 1) / STEPS.length) * 100);
  const values = form.watch();
  const { errors } = form.formState;

  return (
    <div className="space-y-6">
      {focusFellow && (
        <div className="rounded-[14px] border border-[#DDD2F2] bg-[#F6F4FA] px-4 py-3 text-sm text-[#2A1650]">
          Vous souhaitez rejoindre les <strong>CIG Innovation Fellows</strong> :
          complétez les informations de base (étapes 1 et 2), puis détaillez
          votre engagement à l&apos;étape 6.
        </div>
      )}

      {draftRestored && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#EAD6AA] bg-[#FDF8EE] px-4 py-2.5 text-xs sm:text-sm text-[#78520E]">
          <span>
            Brouillon restauré (vos coordonnées personnelles doivent être
            ressaisies par sécurité).
          </span>
          <button
            type="button"
            onClick={clearDraft}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 font-medium underline underline-offset-2 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Effacer le brouillon</span>
          </button>
        </div>
      )}

      {/* Barre de progression */}
      <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-semibold text-[#6F42B8] break-words">
            Étape {stepIndex + 1} sur {STEPS.length} — {currentStep.title}
          </span>
          <span className="tabular-nums text-[#6B6577] shrink-0">
            {progressPct}%
          </span>
        </div>

        <div
          className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAF7]"
          role="progressbar"
          aria-label="Progression du formulaire de candidature"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-[#6F42B8] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>

        <ol className="mt-4 hidden md:grid grid-cols-7 gap-1.5 text-[11px]">
          {STEPS.map((step, idx) => {
            const active = idx === stepIndex;
            const passed = idx < stepIndex;
            return (
              <li
                key={step.id}
                className={cn(
                  "rounded-lg px-2 py-1.5 text-center font-medium transition-colors",
                  active
                    ? "bg-[#6F42B8] text-white"
                    : passed
                      ? "bg-[#F6F4FA] text-[#2A1650]"
                      : "text-[#6B6577]"
                )}
              >
                {idx + 1}. {step.title}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Formulaire */}
      <form
        onSubmit={onSubmit}
        noValidate
        onFocusCapture={(event) => {
          const target = event.target;
          if (
            !(
              target instanceof HTMLInputElement ||
              target instanceof HTMLTextAreaElement ||
              target instanceof HTMLSelectElement
            )
          ) {
            return;
          }
          window.requestAnimationFrame(() => {
            const rect = target.getBoundingClientRect();
            const stickyBar = document.getElementById("wizard-sticky-actions");
            const bottomSafeLimit = stickyBar
              ? stickyBar.getBoundingClientRect().top
              : window.innerHeight;
            const headerEl = document.querySelector("header");
            const headerBottom = headerEl
              ? Math.max(0, headerEl.getBoundingClientRect().bottom)
              : 0;
            if (rect.top < headerBottom + 8 || rect.bottom > bottomSafeLimit - 8) {
              target.scrollIntoView({ block: "center", behavior: "auto" });
            }
          });
        }}
        className="rounded-[18px] border border-[#E6DDF5] bg-white p-5 sm:p-8 shadow-[0_6px_28px_-12px_rgba(42,22,80,0.09)]"
      >
        <m.div
          key={stepIndex}
          initial={
            isReduced
              ? { opacity: 0.9 }
              : { opacity: 0.65, x: stepDirection * MOTION_DISTANCE.slideX }
          }
          animate={{
            opacity: 1,
            x: 0,
            transition: {
              duration: isReduced ? 0.12 : 0.28,
              ease: MOTION_EASE.enter,
            },
          }}
        >
          <div className="mb-6 border-b border-[#EFEAF7] pb-4">
            <h1 className="font-serif text-[clamp(1.45rem,2vw+0.8rem,1.7rem)] font-semibold text-[#2A1650]">
              {currentStep.title}
            </h1>
            <p className="mt-1 text-sm text-[#6B6577]">{currentStep.subtitle}</p>
          </div>

        {stepIndex === 0 && (
          <div className="space-y-5">
            <FieldWrapper
              id="full_name"
              label="Nom et prénoms"
              required
              error={errors.full_name?.message}
            >
              <Input
                id="full_name"
                autoComplete="name"
                enterKeyHint="next"
                aria-invalid={Boolean(errors.full_name)}
                {...form.register("full_name")}
                placeholder="Ex. Kossi Jean-Marc Ahouansou"
              />
            </FieldWrapper>

            <RadioGroupField
              name="gender"
              label="Sexe"
              required
              options={GENDER_OPTIONS}
              value={values.gender}
              onChange={(val) =>
                form.setValue("gender", val, { shouldValidate: true })
              }
              error={errors.gender?.message}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FieldWrapper
                id="email"
                label="Adresse e-mail"
                required
                error={errors.email?.message}
              >
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  enterKeyHint="next"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  {...form.register("email")}
                  placeholder="nom@exemple.com"
                />
              </FieldWrapper>

              <FieldWrapper
                id="phone"
                label="Téléphone / WhatsApp"
                required
                hint="Numéro joignable au Bénin (ex. +229 01 XX XX XX XX)"
                error={errors.phone?.message}
              >
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  enterKeyHint="next"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  {...form.register("phone")}
                  placeholder="+229 01 00 00 00 00"
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FieldWrapper
                id="university"
                label="Université fréquentée"
                required
                error={errors.university?.message}
              >
                <Input
                  id="university"
                  enterKeyHint="next"
                  aria-invalid={Boolean(errors.university)}
                  {...form.register("university")}
                />
              </FieldWrapper>

              <FieldWrapper
                id="faculty"
                label="Établissement, école ou faculté"
                required
                error={errors.faculty?.message}
              >
                <Input
                  id="faculty"
                  enterKeyHint="next"
                  aria-invalid={Boolean(errors.faculty)}
                  {...form.register("faculty")}
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div className="min-w-0 sm:col-span-1">
                <FieldWrapper
                  id="field_of_study"
                  label="Filière de formation"
                  required
                  error={errors.field_of_study?.message}
                >
                  <Input
                    id="field_of_study"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.field_of_study)}
                    {...form.register("field_of_study")}
                    placeholder="Ex. Gestion financière, Statistique..."
                  />
                </FieldWrapper>
              </div>

              <div className="min-w-0 sm:col-span-1">
                <FieldWrapper
                  id="study_level"
                  label="Niveau d'études"
                  required
                  error={errors.study_level?.message}
                >
                  <select
                    id="study_level"
                    aria-invalid={Boolean(errors.study_level)}
                    {...form.register("study_level")}
                    className="flex min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3.5 text-base text-[#2A1650] focus-visible:border-[#6F42B8] focus-visible:outline-2 focus-visible:outline-[#6F42B8]/30"
                  >
                    <option value="">Sélectionner...</option>
                    {STUDY_LEVEL_OPTIONS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>
              </div>

              <div className="min-w-0 sm:col-span-1">
                <FieldWrapper
                  id="academic_year"
                  label="Année académique"
                  required
                  error={errors.academic_year?.message}
                >
                  <Input
                    id="academic_year"
                    enterKeyHint="done"
                    aria-invalid={Boolean(errors.academic_year)}
                    {...form.register("academic_year")}
                    placeholder="2026-2027"
                  />
                </FieldWrapper>
              </div>
            </div>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="space-y-6">
            <RadioGroupField
              name="available_all_three_days"
              label={`Es-tu disponible les trois jours du bootcamp (${siteConfig.dates.bootcampDatesLabel}) ?`}
              required
              options={["Oui", "Non"]}
              value={values.available_all_three_days}
              onChange={(val) =>
                form.setValue("available_all_three_days", val, {
                  shouldValidate: true,
                })
              }
              error={errors.available_all_three_days?.message}
            />

            <RadioGroupField
              name="participation_mode"
              label="Comment souhaites-tu participer ?"
              required
              options={PARTICIPATION_MODES}
              value={values.participation_mode}
              onChange={(val) =>
                form.setValue("participation_mode", val, {
                  shouldValidate: true,
                })
              }
              error={errors.participation_mode?.message}
            />

            <CheckboxGroupField
              name="domains"
              label="Domaine(s) d'intérêt"
              required
              hint="Choisis un ou plusieurs domaines correspondant aux problèmes qui t'intéressent."
              options={APPLICATION_DOMAINS}
              values={values.domains}
              onChange={(vals) =>
                form.setValue(
                  "domains",
                  vals as (typeof APPLICATION_DOMAINS)[number][],
                  { shouldValidate: true }
                )
              }
              error={errors.domains?.message}
            />

            <FieldWrapper
              id="problem_statement"
              label="Problème que je veux résoudre"
              required
              hint="Décris un problème concret observé sur le terrain (600 caractères maximum)."
              charCount={{
                current: (values.problem_statement ?? "").length,
                max: 600,
              }}
              error={errors.problem_statement?.message}
            >
              <Textarea
                id="problem_statement"
                maxLength={600}
                aria-invalid={Boolean(errors.problem_statement)}
                {...form.register("problem_statement")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="problem_evidence"
              label="Qui rencontre ce problème et comment je le sais"
              required
              charCount={{
                current: (values.problem_evidence ?? "").length,
                max: 1000,
              }}
              error={errors.problem_evidence?.message}
            >
              <Textarea
                id="problem_evidence"
                maxLength={1000}
                aria-invalid={Boolean(errors.problem_evidence)}
                {...form.register("problem_evidence")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="solution_idea"
              label="Idée de solution"
              charCount={{
                current: (values.solution_idea ?? "").length,
                max: 1000,
              }}
              error={errors.solution_idea?.message}
            >
              <Textarea
                id="solution_idea"
                maxLength={1000}
                {...form.register("solution_idea")}
                placeholder="Si tu as déjà une piste de solution, décris-la brièvement."
              />
            </FieldWrapper>

            <FieldWrapper
              id="skills"
              label="Compétences que j'apporte"
              required
              hint="Ex. analyse financière, terrain, communication, droit, design, développement, gestion..."
              charCount={{
                current: (values.skills ?? "").length,
                max: 1000,
              }}
              error={errors.skills?.message}
            >
              <Textarea
                id="skills"
                rows={3}
                maxLength={1000}
                aria-invalid={Boolean(errors.skills)}
                {...form.register("skills")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="motivation"
              label="Pourquoi je veux participer"
              required
              charCount={{
                current: (values.motivation ?? "").length,
                max: 1000,
              }}
              error={errors.motivation?.message}
            >
              <Textarea
                id="motivation"
                maxLength={1000}
                aria-invalid={Boolean(errors.motivation)}
                {...form.register("motivation")}
              />
            </FieldWrapper>

            <RadioGroupField
              name="team_status"
              label="Format de candidature"
              required
              options={TEAM_STATUS_OPTIONS}
              value={values.team_status}
              onChange={(val) =>
                form.setValue("team_status", val, { shouldValidate: true })
              }
              error={errors.team_status?.message}
            />

            {values.team_status === "en_equipe" && (
              <FieldWrapper
                id="team_members_names"
                label="Noms des membres de l'équipe"
                required
                hint="Note : chaque membre doit idéalement soumettre sa fiche ou être clairement identifié."
                error={errors.team_members_names?.message}
              >
                <Input
                  id="team_members_names"
                  enterKeyHint="done"
                  aria-invalid={Boolean(errors.team_members_names)}
                  {...form.register("team_members_names")}
                  placeholder="Nom 1, Nom 2, Nom 3..."
                />
              </FieldWrapper>
            )}
          </div>
        )}

        {stepIndex === 2 && <Step3Experience form={form} />}
        {stepIndex === 3 && <Step4Diagnostic form={form} />}
        {stepIndex === 4 && <Step5Vision form={form} />}
        {stepIndex === 5 && <Step6FellowsAmbition form={form} />}
        {stepIndex === 6 && (
          <WizardReviewStep
            form={form}
            onJumpToStep={(idx) => {
              setStepDirection(idx < stepIndex ? -1 : 1);
              setStepIndex(idx);
            }}
            skippedSteps={skippedSteps}
            turnstileSiteKey={turnstileSiteKey}
          />
        )}
        </m.div>

        {submitError && (
          <div
            role="alert"
            className="mt-6 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            {submitError}
          </div>
        )}

        {/* Barre d'actions collante en bas sur mobile et accessible au pouce */}
        <div
          id="wizard-sticky-actions"
          className="sticky bottom-0 z-20 -mx-5 mt-8 flex flex-col-reverse gap-3 rounded-b-[18px] border-t border-[#EFEAF7] bg-white/95 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0 sm:backdrop-blur-none"
        >
          <div className="flex items-center gap-3">
            {stepIndex > 0 && (
              <Button
                type="button"
                variant="secondary"
                onClick={handlePrev}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Précédent</span>
              </Button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {stepIndex >= 2 && stepIndex <= 5 && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleSkipOptionalStep}
              >
                Passer cette étape
              </Button>
            )}

            {stepIndex < STEPS.length - 1 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="w-full sm:w-auto"
              >
                <span>Suivant</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting || submitSuccess}
                className="w-full sm:w-auto"
              >
                {submitSuccess ? (
                  <>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                      <m.path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.24, ease: MOTION_EASE.enter }}
                      />
                    </svg>
                    <span>Candidature envoyée</span>
                  </>
                ) : isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Envoyer ma candidature</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>

      <p className="text-center text-xs text-[#6B6577]">
        Vos réponses aux étapes 2 à 6 sont enregistrées automatiquement comme
        brouillon sur cet appareil (hors identité et coordonnées personnelles).
      </p>
    </div>
  );
}
