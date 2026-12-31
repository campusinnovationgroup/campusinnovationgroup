"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Loader2, Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  privacyRequestSchema,
  type PrivacyRequestFormValues,
  type PrivacyRequestInput,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  getTurnstilePreSubmitError,
  resolveTurnstileSiteKey,
  TURNSTILE_WAIT_MESSAGE,
  TurnstileWidget,
  type TurnstileWidgetStatus,
} from "@/components/security/TurnstileWidget";

interface PrivacyRequestFormProps {
  turnstileSiteKey?: string;
}

export function PrivacyRequestForm({
  turnstileSiteKey,
}: PrivacyRequestFormProps) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const form = useForm<
    PrivacyRequestFormValues,
    unknown,
    PrivacyRequestInput
  >({
    resolver: zodResolver(privacyRequestSchema),
    defaultValues: {
      full_name: "",
      email: "",
      request_type: "deletion",
      details: "",
      honeypot: "",
      turnstile_token: "",
    },
    mode: "onTouched",
  });

  const { errors } = form.formState;

  const focusFirstError = (fieldKeys: string[]) => {
    const idMap: Record<string, string> = {
      full_name: "privacy-full-name",
      email: "privacy-email",
      request_type: "privacy-request-type",
      details: "privacy-details",
    };
    for (const key of fieldKeys) {
      const targetId = idMap[key];
      if (!targetId) continue;
      const el = document.getElementById(targetId);
      if (el) {
        el.focus({ preventScroll: true });
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        el.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "center",
        });
        break;
      }
    }
  };

  const onSubmit = form.handleSubmit(
    async (data) => {
      const preSubmitError = getTurnstilePreSubmitError(
        turnstileSiteKey,
        turnstileStatus,
        data.turnstile_token
      );
      if (preSubmitError) {
        setSubmitError(preSubmitError);
        return;
      }

      setSubmitError(null);
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/privacy-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
        };

        if (!response.ok || !payload.ok) {
          if (hasTurnstileKey) {
            form.setValue("turnstile_token", "");
            setTurnstileResetKey((prev) => prev + 1);
          }
          setSubmitError(
            payload.error ??
              "Impossible d'enregistrer votre demande pour le moment."
          );
          return;
        }
        setSubmitted(true);
      } catch {
        if (hasTurnstileKey) {
          form.setValue("turnstile_token", "");
          setTurnstileResetKey((prev) => prev + 1);
        }
        setSubmitError(
          "Erreur réseau lors de l'envoi. Vous pouvez aussi écrire par e-mail."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    (invalidErrors) => {
      focusFirstError(Object.keys(invalidErrors));
    }
  );

  return (
    <div className="mt-4 rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] p-4 sm:p-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="privacy-rights-panel"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#2A1650] cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Shield className="h-4 w-4 shrink-0 text-[#6F42B8]" aria-hidden="true" />
          <span>Formulaire d&apos;exercice de vos droits (accès, rectification, suppression)</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#6F42B8] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div id="privacy-rights-panel" className="mt-4 border-t border-[#E6DDF5] pt-4">
          {submitted ? (
            <div className="flex items-start gap-3 rounded-[12px] border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-sm text-[#065F46]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Demande transmise à l&apos;équipe coordinatrice</p>
                <p className="mt-1">
                  Si une fiche correspond à votre adresse e-mail, votre demande sera
                  traitée dans les meilleurs délais conformément au cadre APDP.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="privacy-full-name">Nom et prénoms</Label>
                  <Input
                    id="privacy-full-name"
                    autoComplete="name"
                    enterKeyHint="next"
                    aria-invalid={Boolean(errors.full_name)}
                    {...form.register("full_name")}
                  />
                  {errors.full_name && (
                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                      {errors.full_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="privacy-email">Adresse e-mail concernée</Label>
                  <Input
                    id="privacy-email"
                    type="email"
                    inputMode="email"
                    enterKeyHint="next"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    {...form.register("email")}
                  />
                  {errors.email && (
                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="privacy-request-type">Objet de la demande</Label>
                <select
                  id="privacy-request-type"
                  aria-invalid={Boolean(errors.request_type)}
                  {...form.register("request_type")}
                  className="flex h-11 min-h-[44px] w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3.5 text-base text-[#2A1650] focus-visible:border-[#6F42B8] focus-visible:outline-2 focus-visible:outline-[#6F42B8]/30"
                >
                  <option value="access">Accéder à mes données enregistrées</option>
                  <option value="rectification">Rectifier mes informations</option>
                  <option value="deletion">Supprimer mon dossier / mes données</option>
                  <option value="opposition">M&apos;opposer à la conservation ou au recontact</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="privacy-details">Précisions</Label>
                <Textarea
                  id="privacy-details"
                  rows={3}
                  maxLength={1500}
                  aria-invalid={Boolean(errors.details)}
                  {...form.register("details")}
                  placeholder="Précisez votre établissement ou l'objet exact de votre demande..."
                />
                {errors.details && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {errors.details.message}
                  </p>
                )}
              </div>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="privacy-hp">Ne pas remplir</label>
                <input
                  id="privacy-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...form.register("honeypot")}
                />
              </div>

              <TurnstileWidget
                siteKey={turnstileSiteKey}
                resetKey={turnstileResetKey}
                onStatusChange={handleTurnstileStatusChange}
                onTokenChange={(token) =>
                  form.setValue("turnstile_token", token, {
                    shouldValidate: true,
                  })
                }
              />

              {submitError && (
                <p
                  role="alert"
                  className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
                >
                  {submitError}
                </p>
              )}

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Envoi...</span>
                  </>
                ) : (
                  <span>Transmettre la demande</span>
                )}
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
