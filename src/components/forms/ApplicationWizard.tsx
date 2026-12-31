"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Trash2,
} from "lucide-react";
import {
  APPLICATION_DOMAINS,
  BOOTCAMP_SKILLS_OPTIONS,
  GENDER_OPTIONS,
  PARTICIPATION_MODES,
  Q5_1_WILLINGNESS_OPTIONS,
  Q5_2_CONTRIBUTION_AREAS_OPTIONS,
  Q5_5_WEEKLY_TIME_OPTIONS,
  Q5_6_ROLES_OPTIONS,
  QUESTION_LABELS,
  STUDY_LEVEL_OPTIONS,
  TEAM_STATUS_OPTIONS,
} from "@/lib/form-options";
import {
  shortApplicationSchema,
  step1ShortIdentitySchema,
  step2FellowModuleSchema,
  step2ShortBootcampSchema,
  type ShortApplicationFormValues,
  type ShortApplicationInput,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckboxGroupField,
  FieldWrapper,
  RadioGroupField,
} from "@/components/forms/FormFieldHelpers";
import { WizardReviewStep } from "@/components/forms/WizardReviewStep";
import {
  getTurnstilePreSubmitError,
  resolveTurnstileSiteKey,
  TURNSTILE_WAIT_MESSAGE,
  type TurnstileWidgetStatus,
} from "@/components/security/TurnstileWidget";
import { cn } from "@/lib/utils";

const DRAFT_STORAGE_KEY = "cig_application_draft_v2";

type StepId = "identity" | "fellow" | "bootcamp" | "review";

interface WizardStepDef {
  id: StepId;
  title: string;
  subtitle: string;
}

function buildDefaultValues(focusFellow: boolean): ShortApplicationFormValues {
  return {
    full_name: "",
    email: "",
    phone: "",
    faculty: "ENEAM",
    field_of_study: "",
    study_level: "",
    gender: "",
    entry_profile: focusFellow ? "fellow" : "bootcamp",
    wants_bootcamp: !focusFellow,
    wants_fellow: focusFellow,
    available_all_three_days: "",
    participation_mode: "",
    domains: [],
    problem_statement: "",
    skills_list: [],
    skills_other: "",
    team_status: "",
    team_members_names: "",
    motivation: "",
    fellow: {
      q5_1: "",
      q5_2: [],
      q5_2_other: "",
      q5_5: "",
      q5_6: [],
      q5_6_other: "",
      q6_3: "",
    },
    consent_privacy: false,
    consent_second_edition: false,
    honeypot: "",
    turnstile_token: "",
  };
}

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
    const clean = (opt: string) => opt.replace(/[^a-zA-Z0-9]/g, "_");
    const candidateIds = [fieldKey];

    if (fieldKey === "available_all_three_days") {
      candidateIds.push("available_all_three_days-Oui");
    }
    if (fieldKey === "participation_mode") {
      candidateIds.push("participation_mode-avec_idee");
    }
    if (fieldKey === "team_status") {
      candidateIds.push("team_status-seul");
    }
    if (fieldKey === "domains") {
      candidateIds.push(`domains-${clean(APPLICATION_DOMAINS[0])}`);
    }
    if (fieldKey === "skills_list") {
      candidateIds.push(`skills_list-${clean(BOOTCAMP_SKILLS_OPTIONS[0])}`);
    }
    if (fieldKey === "q5_1") {
      candidateIds.push(`q5_1-${clean(Q5_1_WILLINGNESS_OPTIONS[0])}`);
    }
    if (fieldKey === "q5_2") {
      candidateIds.push(`q5_2-${clean(Q5_2_CONTRIBUTION_AREAS_OPTIONS[0])}`);
    }
    if (fieldKey === "q5_5") {
      candidateIds.push(`q5_5-${clean(Q5_5_WEEKLY_TIME_OPTIONS[0])}`);
    }
    if (fieldKey === "q5_6") {
      candidateIds.push(`q5_6-${clean(Q5_6_ROLES_OPTIONS[0])}`);
    }
    if (fieldKey === "q6_3") {
      candidateIds.push("fellow_q6_3");
    }
    if (fieldKey === "q5_2_other") {
      candidateIds.push("fellow_q5_2_other");
    }
    if (fieldKey === "q5_6_other") {
      candidateIds.push("fellow_q5_6_other");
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
  const [stepIndex, setStepIndex] = useState(0);
  const [draftRestored, setDraftRestored] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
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

  const defaultValues = useMemo(
    () => buildDefaultValues(focusFellow),
    [focusFellow]
  );

  const form = useForm<
    ShortApplicationFormValues,
    unknown,
    ShortApplicationInput
  >({
    resolver: zodResolver(shortApplicationSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const wantsBootcamp = form.watch("wants_bootcamp");
  const participationMode = form.watch("participation_mode");
  const skillsList = form.watch("skills_list") ?? [];
  const teamStatus = form.watch("team_status");
  const problemStatement = form.watch("problem_statement") ?? "";
  const motivation = form.watch("motivation") ?? "";
  const fellowQ52 = form.watch("fellow.q5_2") ?? [];
  const fellowQ56 = form.watch("fellow.q5_6") ?? [];
  const fellowQ63 = form.watch("fellow.q6_3") ?? "";

  const steps = useMemo<WizardStepDef[]>(() => {
    if (!focusFellow) {
      return [
        {
          id: "identity",
          title: "Vous",
          subtitle: "Vos informations académiques (obligatoire)",
        },
        {
          id: "bootcamp",
          title: "Votre candidature",
          subtitle: "Bootcamp à l'ENEAM (obligatoire)",
        },
        {
          id: "review",
          title: "Envoi",
          subtitle: "Relecture et validation",
        },
      ];
    }

    const list: WizardStepDef[] = [
      {
        id: "identity",
        title: "Vous",
        subtitle: "Vos informations académiques (obligatoire)",
      },
      {
        id: "fellow",
        title: "CIG Innovation Fellows",
        subtitle: "Engagement communautaire (obligatoire)",
      },
    ];
    if (wantsBootcamp) {
      list.push({
        id: "bootcamp",
        title: "Votre candidature",
        subtitle: "Bootcamp à l'ENEAM (obligatoire)",
      });
    }
    list.push({
      id: "review",
      title: "Envoi",
      subtitle: "Relecture et validation",
    });
    return list;
  }, [focusFellow, wantsBootcamp]);

  const safeStepIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];

  useEffect(() => {
    if (stepIndex !== safeStepIndex) {
      setStepIndex(safeStepIndex);
    }
  }, [stepIndex, safeStepIndex]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<ShortApplicationFormValues>;

      form.reset({
        ...buildDefaultValues(focusFellow),
        faculty: parsed.faculty || "ENEAM",
        field_of_study: parsed.field_of_study || "",
        study_level: parsed.study_level || "",
        available_all_three_days: parsed.available_all_three_days || "",
        participation_mode: parsed.participation_mode || "",
        domains: Array.isArray(parsed.domains) ? parsed.domains : [],
        problem_statement: parsed.problem_statement || "",
        skills_list: Array.isArray(parsed.skills_list) ? parsed.skills_list : [],
        skills_other: parsed.skills_other || "",
        team_status: parsed.team_status || "",
        team_members_names: parsed.team_members_names || "",
        motivation: parsed.motivation || "",
        fellow: {
          q5_1: parsed.fellow?.q5_1 || "",
          q5_2: Array.isArray(parsed.fellow?.q5_2) ? parsed.fellow.q5_2 : [],
          q5_2_other: parsed.fellow?.q5_2_other || "",
          q5_5: parsed.fellow?.q5_5 || "",
          q5_6: Array.isArray(parsed.fellow?.q5_6) ? parsed.fellow.q5_6 : [],
          q5_6_other: parsed.fellow?.q5_6_other || "",
          q6_3: parsed.fellow?.q6_3 || "",
        },
        entry_profile: focusFellow ? "fellow" : "bootcamp",
        wants_bootcamp: focusFellow ? Boolean(parsed.wants_bootcamp) : true,
        wants_fellow: focusFellow ? true : Boolean(parsed.wants_fellow),
        full_name: "",
        email: "",
        phone: "",
        gender: "",
        consent_privacy: false,
        consent_second_edition: false,
        turnstile_token: "",
        honeypot: "",
      });

      setDraftRestored(true);
    } catch {
      // Ignore les brouillons corrompus
    }
  }, [focusFellow, form]);

  useEffect(() => {
    const subscription = form.watch((value, info) => {
      if (info?.name) {
        form.clearErrors(info.name);
      }

      try {
        // Ne mémorise aucune coordonnée ni donnée personnelle sensible en localStorage
        const safeDraft = {
          faculty: value.faculty,
          field_of_study: value.field_of_study,
          study_level: value.study_level,
          wants_bootcamp: value.wants_bootcamp,
          wants_fellow: value.wants_fellow,
          available_all_three_days: value.available_all_three_days,
          participation_mode: value.participation_mode,
          domains: value.domains,
          problem_statement: value.problem_statement,
          skills_list: value.skills_list,
          skills_other: value.skills_other,
          team_status: value.team_status,
          team_members_names: value.team_members_names,
          motivation: value.motivation,
          fellow: value.fellow,
        };
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(safeDraft));
      } catch {
        // Quota localStorage indisponible
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const clearDraft = () => {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    form.reset(buildDefaultValues(focusFellow));
    setStepIndex(0);
    setDraftRestored(false);
  };

  const scrollToFormTop = () => {
    const behavior = getScrollBehavior();
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior });
    });
  };

  const validateCurrentStep = async (): Promise<boolean> => {
    const values = form.getValues();
    form.clearErrors();

    if (currentStep.id === "identity") {
      const result = step1ShortIdentitySchema.safeParse({
        full_name: values.full_name,
        email: values.email,
        phone: values.phone,
        faculty: values.faculty,
        field_of_study: values.field_of_study,
        study_level: values.study_level,
        gender: values.gender ?? "",
      });
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0] as keyof ShortApplicationFormValues;
          form.setError(field, { message: issue.message });
        }
        const firstField = String(result.error.issues[0]?.path[0] ?? "");
        if (firstField) focusFieldByKey(firstField);
        return false;
      }
      return true;
    }

    if (currentStep.id === "bootcamp") {
      const result = step2ShortBootcampSchema.safeParse({
        available_all_three_days: values.available_all_three_days ?? "",
        participation_mode: values.participation_mode ?? "",
        domains: values.domains ?? [],
        problem_statement: values.problem_statement ?? "",
        skills_list: values.skills_list ?? [],
        skills_other: values.skills_other ?? "",
        team_status: values.team_status ?? "",
        team_members_names: values.team_members_names ?? "",
        motivation: values.motivation ?? "",
      });
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0] as keyof ShortApplicationFormValues;
          form.setError(field, { message: issue.message });
        }
        const firstField = String(result.error.issues[0]?.path[0] ?? "");
        if (firstField) focusFieldByKey(firstField);
        return false;
      }
      return true;
    }

    if (currentStep.id === "fellow") {
      const result = step2FellowModuleSchema.safeParse(values.fellow);
      if (!result.success) {
        for (const issue of result.error.issues) {
          form.setError(
            `fellow.${String(issue.path[0])}` as keyof ShortApplicationFormValues,
            { message: issue.message }
          );
        }
        const firstKey = String(result.error.issues[0]?.path[0] ?? "");
        if (firstKey) focusFieldByKey(firstKey);
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = async () => {
    const valid = await validateCurrentStep();
    if (!valid) return;
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    scrollToFormTop();
  };

  const handlePrev = () => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
    scrollToFormTop();
  };

  const jumpToStepId = (id: "identity" | "bootcamp" | "fellow") => {
    const idx = steps.findIndex((s) => s.id === id);
    if (idx >= 0) {
      setStepIndex(idx);
      scrollToFormTop();
    }
  };

  const onSubmit = form.handleSubmit(
    async (validData) => {
      const preSubmitError = getTurnstilePreSubmitError(
        turnstileSiteKey,
        turnstileStatus,
        validData.turnstile_token
      );
      if (preSubmitError) {
        setSubmitError(preSubmitError);
        return;
      }

      setSubmitError(null);
      setIsSubmitting(true);
      try {
        const response = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(validData),
        });

        const payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
          fieldErrors?: Record<string, string[]>;
        };

        if (!response.ok || !payload.ok) {
          if (hasTurnstileKey) {
            form.setValue("turnstile_token", "");
            setTurnstileResetKey((prev) => prev + 1);
          }
          setSubmitError(
            payload.error ||
              "L'envoi n'a pas abouti. Vérifiez vos champs et réessayez."
          );
          if (payload.fieldErrors) {
            const entries = Object.entries(payload.fieldErrors);
            for (const [key, messages] of entries) {
              if (messages && messages.length > 0) {
                form.setError(key as keyof ShortApplicationFormValues, {
                  message: messages[0],
                });
              }
            }
          }
          return;
        }

        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        setSubmitSuccess(true);
        router.push("/postuler/confirmation");
      } catch {
        if (hasTurnstileKey) {
          form.setValue("turnstile_token", "");
          setTurnstileResetKey((prev) => prev + 1);
        }
        setSubmitError(
          "Une erreur réseau est survenue. Vérifiez votre connexion et réessayez."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    (formErrors) => {
      const firstKey = Object.keys(formErrors)[0];
      if (firstKey) {
        if (
          [
            "full_name",
            "email",
            "phone",
            "faculty",
            "field_of_study",
            "study_level",
            "gender",
          ].includes(firstKey)
        ) {
          jumpToStepId("identity");
        } else if (firstKey === "fellow") {
          jumpToStepId("fellow");
        } else if (
          [
            "available_all_three_days",
            "participation_mode",
            "domains",
            "problem_statement",
            "skills_list",
            "skills_other",
            "team_status",
            "team_members_names",
            "motivation",
          ].includes(firstKey)
        ) {
          jumpToStepId("bootcamp");
        } else {
          focusFieldByKey(firstKey);
        }
      }
    }
  );

  const progressPct = Math.round(((safeStepIndex + 1) / steps.length) * 100);
  const { errors } = form.formState;

  return (
    <div className="space-y-6">
      {/* En-tête de confort : durée estimée + restauration éventuelle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E6DDF5] bg-white px-4 py-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2 font-medium text-[#2A1650]">
          <Clock className="h-4 w-4 shrink-0 text-[#6F42B8]" aria-hidden="true" />
          <span>Environ 4 minutes</span>
        </div>
        {draftRestored && (
          <div className="flex items-center gap-2">
            <span className="text-[#6F42B8]">Brouillon repris</span>
            <button
              type="button"
              onClick={clearDraft}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#6B6577] hover:text-[#991B1B] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Effacer</span>
            </button>
          </div>
        )}
      </div>

      {/* Barre de progression claire dès 320 px */}
      <div className="rounded-[16px] border border-[#E6DDF5] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-semibold text-[#6F42B8] break-words">
            Étape {safeStepIndex + 1} sur {steps.length} — {currentStep.title}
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
            className="h-full w-full origin-left rounded-full bg-[#6F42B8]"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>

        <ol
          className={cn(
            "mt-4 hidden md:grid gap-1.5 text-xs",
            steps.length === 4 ? "grid-cols-4" : "grid-cols-3"
          )}
        >
          {steps.map((step, idx) => {
            const active = idx === safeStepIndex;
            const passed = idx < safeStepIndex;
            return (
              <li
                key={step.id}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-center font-medium transition-colors",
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
        <div key={currentStep.id}>
          <div className="mb-6 border-b border-[#EFEAF7] pb-4">
            <h2 className="font-serif text-[clamp(1.35rem,2vw+0.75rem,1.65rem)] font-semibold text-[#2A1650]">
              {currentStep.title}
            </h2>
            <p className="mt-1 text-sm text-[#6B6577]">
              {currentStep.subtitle}
            </p>
          </div>

          {currentStep.id === "identity" && (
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

              <div className="grid gap-5 sm:grid-cols-2">
                <FieldWrapper
                  id="email"
                  label="E-mail"
                  required
                  error={errors.email?.message}
                >
                  <Input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.email)}
                    {...form.register("email")}
                    placeholder="exemple@gmail.com"
                  />
                </FieldWrapper>

                <FieldWrapper
                  id="phone"
                  label="Téléphone / WhatsApp"
                  required
                  error={errors.phone?.message}
                >
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.phone)}
                    {...form.register("phone")}
                    placeholder="+229 01 XX XX XX XX"
                  />
                </FieldWrapper>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FieldWrapper
                  id="faculty"
                  label="Établissement / faculté"
                  required
                  error={errors.faculty?.message}
                >
                  <Input
                    id="faculty"
                    autoComplete="organization"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.faculty)}
                    {...form.register("faculty")}
                    placeholder="ENEAM"
                  />
                </FieldWrapper>

                <FieldWrapper
                  id="field_of_study"
                  label="Filière"
                  required
                  error={errors.field_of_study?.message}
                >
                  <Input
                    id="field_of_study"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.field_of_study)}
                    {...form.register("field_of_study")}
                    placeholder="Ex. Statistiques, Informatique de Gestion..."
                  />
                </FieldWrapper>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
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
                    className="flex h-11 min-h-[44px] w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3.5 text-base text-[#2A1650] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F42B8]"
                  >
                    <option value="">Sélectionner votre niveau...</option>
                    {STUDY_LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>

                <FieldWrapper
                  id="gender"
                  label="Sexe"
                  required={false}
                  error={errors.gender?.message}
                >
                  <select
                    id="gender"
                    aria-invalid={Boolean(errors.gender)}
                    {...form.register("gender")}
                    className="flex h-11 min-h-[44px] w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3.5 text-base text-[#2A1650] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F42B8]"
                  >
                    <option value="">Non précisé</option>
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>
              </div>
            </div>
          )}

          {currentStep.id === "fellow" && (
            <div className="space-y-6">
              <RadioGroupField
                name="q5_1"
                label={`1. ${QUESTION_LABELS.q5_1}`}
                required
                options={Q5_1_WILLINGNESS_OPTIONS}
                value={form.watch("fellow.q5_1") ?? ""}
                onChange={(val) =>
                  form.setValue(
                    "fellow.q5_1",
                    val as NonNullable<ShortApplicationFormValues["fellow"]>["q5_1"],
                    { shouldValidate: true }
                  )
                }
                error={errors.fellow?.q5_1?.message}
              />

              <CheckboxGroupField
                name="q5_2"
                label={`2. ${QUESTION_LABELS.q5_2}`}
                required
                hint="Choisissez jusqu'à 3 domaines maximum."
                maxSelections={3}
                options={Q5_2_CONTRIBUTION_AREAS_OPTIONS}
                values={fellowQ52}
                onChange={(next) =>
                  form.setValue(
                    "fellow.q5_2",
                    next as NonNullable<ShortApplicationFormValues["fellow"]>["q5_2"],
                    { shouldValidate: true }
                  )
                }
                error={errors.fellow?.q5_2?.message}
              />

              {fellowQ52.includes("Autres") && (
                <FieldWrapper
                  id="fellow_q5_2_other"
                  label={QUESTION_LABELS.q5_2_other}
                  required
                  error={errors.fellow?.q5_2_other?.message}
                >
                  <Input
                    id="fellow_q5_2_other"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.fellow?.q5_2_other)}
                    {...form.register("fellow.q5_2_other")}
                    placeholder="Précisez..."
                  />
                </FieldWrapper>
              )}

              <RadioGroupField
                name="q5_5"
                label={`3. ${QUESTION_LABELS.q5_5}`}
                required
                options={Q5_5_WEEKLY_TIME_OPTIONS}
                value={form.watch("fellow.q5_5") ?? ""}
                onChange={(val) =>
                  form.setValue(
                    "fellow.q5_5",
                    val as NonNullable<ShortApplicationFormValues["fellow"]>["q5_5"],
                    { shouldValidate: true }
                  )
                }
                error={errors.fellow?.q5_5?.message}
              />

              <CheckboxGroupField
                name="q5_6"
                label={`4. ${QUESTION_LABELS.q5_6}`}
                required
                hint="Choisissez jusqu'à 2 rôles maximum."
                maxSelections={2}
                options={Q5_6_ROLES_OPTIONS}
                values={fellowQ56}
                onChange={(next) =>
                  form.setValue(
                    "fellow.q5_6",
                    next as NonNullable<ShortApplicationFormValues["fellow"]>["q5_6"],
                    { shouldValidate: true }
                  )
                }
                error={errors.fellow?.q5_6?.message}
              />

              {fellowQ56.includes("Autre") && (
                <FieldWrapper
                  id="fellow_q5_6_other"
                  label={QUESTION_LABELS.q5_6_other}
                  required
                  error={errors.fellow?.q5_6_other?.message}
                >
                  <Input
                    id="fellow_q5_6_other"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.fellow?.q5_6_other)}
                    {...form.register("fellow.q5_6_other")}
                    placeholder="Précisez le rôle souhaité..."
                  />
                </FieldWrapper>
              )}

              <FieldWrapper
                id="fellow_q6_3"
                label="5. Qu'aimerais-tu accomplir avec CIG ?"
                required
                charCount={{ current: fellowQ63.length, max: 300 }}
                error={errors.fellow?.q6_3?.message}
              >
                <Textarea
                  id="fellow_q6_3"
                  rows={3}
                  maxLength={300}
                  aria-invalid={Boolean(errors.fellow?.q6_3)}
                  {...form.register("fellow.q6_3")}
                  placeholder="Expliquez en quelques lignes ce que vous souhaitez réaliser avec CIG."
                />
              </FieldWrapper>

              <div className="rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4">
                <label
                  htmlFor="wants_bootcamp"
                  className="flex min-h-[44px] items-start gap-3 text-sm text-[#2A1650] cursor-pointer"
                >
                  <Checkbox
                    id="wants_bootcamp"
                    checked={Boolean(wantsBootcamp)}
                    onCheckedChange={(checked) =>
                      form.setValue("wants_bootcamp", checked === true, {
                        shouldValidate: true,
                      })
                    }
                    className="mt-0.5"
                  />
                  <span className="min-w-0 break-words leading-relaxed">
                    <strong className="font-medium text-[#2A1650]">
                      Je souhaite aussi participer au bootcamp
                    </strong>
                    <span className="block text-xs text-[#6B6577] mt-0.5">
                      Facultatif — affiche les questions du bootcamp à l&apos;étape
                      suivante.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          )}

          {currentStep.id === "bootcamp" && (
            <div className="space-y-6">
              <RadioGroupField
                name="available_all_three_days"
                label="1. Es-tu disponible les 3 jours du bootcamp (jeudi, vendredi et samedi en présentiel à l'ENEAM) ?"
                required
                options={["Oui", "Non"]}
                value={form.watch("available_all_three_days") ?? ""}
                onChange={(val) =>
                  form.setValue(
                    "available_all_three_days",
                    val as "Oui" | "Non",
                    { shouldValidate: true }
                  )
                }
                error={errors.available_all_three_days?.message}
              />

              <RadioGroupField
                name="participation_mode"
                label="2. Comment participes-tu ?"
                required
                options={PARTICIPATION_MODES}
                value={participationMode ?? ""}
                onChange={(val) =>
                  form.setValue(
                    "participation_mode",
                    val as "avec_idee" | "sans_idee",
                    { shouldValidate: true }
                  )
                }
                error={errors.participation_mode?.message}
              />

              <CheckboxGroupField
                name="domains"
                label="3. Domaines d'intérêt"
                required
                hint="Sélectionnez jusqu'à 3 domaines maximum."
                maxSelections={3}
                options={APPLICATION_DOMAINS}
                values={form.watch("domains") ?? []}
                onChange={(next) =>
                  form.setValue(
                    "domains",
                    next as ShortApplicationFormValues["domains"],
                    { shouldValidate: true }
                  )
                }
                error={errors.domains?.message}
              />

              <FieldWrapper
                id="problem_statement"
                label="4. Le problème que tu veux résoudre"
                required={participationMode === "avec_idee"}
                description="Qui rencontre ce problème ? As-tu déjà une idée de solution ?"
                charCount={{ current: problemStatement.length, max: 400 }}
                error={errors.problem_statement?.message}
              >
                <Textarea
                  id="problem_statement"
                  rows={3}
                  maxLength={400}
                  aria-invalid={Boolean(errors.problem_statement)}
                  {...form.register("problem_statement")}
                  placeholder={
                    participationMode === "avec_idee"
                      ? "Décrivez le problème réel, qui le vit et votre piste de solution..."
                      : "Facultatif si vous rejoignez sans idée précise."
                  }
                />
              </FieldWrapper>

              <CheckboxGroupField
                name="skills_list"
                label="5. Compétences que tu apportes"
                required
                options={BOOTCAMP_SKILLS_OPTIONS}
                values={skillsList}
                onChange={(next) =>
                  form.setValue(
                    "skills_list",
                    next as ShortApplicationFormValues["skills_list"],
                    { shouldValidate: true }
                  )
                }
                error={errors.skills_list?.message}
              />

              {skillsList.includes("Autres") && (
                <FieldWrapper
                  id="skills_other"
                  label="Précisez vos autres compétences"
                  required
                  charCount={{
                    current: (form.watch("skills_other") ?? "").length,
                    max: 200,
                  }}
                  error={errors.skills_other?.message}
                >
                  <Input
                    id="skills_other"
                    maxLength={200}
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.skills_other)}
                    {...form.register("skills_other")}
                    placeholder="Ex. Vidéo, rédaction, agronomie..."
                  />
                </FieldWrapper>
              )}

              <RadioGroupField
                name="team_status"
                label="6. Seul(e) ou en équipe ?"
                required
                options={TEAM_STATUS_OPTIONS}
                value={teamStatus ?? ""}
                onChange={(val) =>
                  form.setValue("team_status", val as "seul" | "en_equipe", {
                    shouldValidate: true,
                  })
                }
                error={errors.team_status?.message}
              />

              {teamStatus === "en_equipe" && (
                <FieldWrapper
                  id="team_members_names"
                  label="Noms des membres de l'équipe"
                  required
                  error={errors.team_members_names?.message}
                >
                  <Input
                    id="team_members_names"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.team_members_names)}
                    {...form.register("team_members_names")}
                    placeholder="Nom 1, Nom 2, Nom 3..."
                  />
                </FieldWrapper>
              )}

              <FieldWrapper
                id="motivation"
                label="7. Pourquoi veux-tu participer ?"
                required
                charCount={{ current: motivation.length, max: 300 }}
                error={errors.motivation?.message}
              >
                <Textarea
                  id="motivation"
                  rows={3}
                  maxLength={300}
                  aria-invalid={Boolean(errors.motivation)}
                  {...form.register("motivation")}
                  placeholder="Expliquez en quelques phrases ce qui vous motive à participer."
                />
              </FieldWrapper>
            </div>
          )}

          {currentStep.id === "review" && (
            <WizardReviewStep
              form={form}
              onJumpToStepId={jumpToStepId}
              focusFellow={focusFellow}
              turnstileSiteKey={turnstileSiteKey}
              turnstileResetKey={turnstileResetKey}
              onTurnstileStatusChange={handleTurnstileStatusChange}
            />
          )}
        </div>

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
          className="sticky bottom-0 z-50 -mx-5 mt-8 flex items-center justify-between gap-2.5 rounded-b-[18px] border-t border-[#EFEAF7] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0"
        >
          <div>
            {safeStepIndex > 0 && (
              <Button
                key="btn-wizard-prev"
                type="button"
                variant="secondary"
                onClick={handlePrev}
                className="min-w-[44px]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Précédent</span>
              </Button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            {safeStepIndex < steps.length - 1 ? (
              <Button
                key="btn-wizard-next"
                type="button"
                onClick={handleNext}
                className="min-w-[120px]"
              >
                <span>Suivant</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                key="btn-wizard-submit"
                type="submit"
                disabled={isSubmitting || submitSuccess}
              >
                {submitSuccess ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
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
        Vos réponses (hors identité et coordonnées) sont mémorisées en
        brouillon sur cet appareil.
      </p>
    </div>
  );
}
