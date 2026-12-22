"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { PARTNER_SUPPORT_OPTIONS } from "@/lib/form-options";
import {
  partnerInquirySchema,
  type PartnerInquiryFormValues,
  type PartnerInquiryInput,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import {
  CheckboxGroupField,
  FieldWrapper,
} from "@/components/forms/FormFieldHelpers";

interface PartnerFormProps {
  turnstileSiteKey?: string;
}

const PARTNER_FIELD_ID_MAP: Record<string, string> = {
  organization_name: "organization_name",
  sector: "sector",
  contact_name: "contact_name",
  contact_role: "contact_role",
  email: "partner_email",
  phone: "partner_phone",
  support_types: `support_types-${PARTNER_SUPPORT_OPTIONS[0].replace(/[^a-zA-Z0-9]/g, "_")}`,
  message: "partner_message",
  consent_privacy: "partner_consent",
};

export function PartnerForm({ turnstileSiteKey }: PartnerFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<
    PartnerInquiryFormValues,
    unknown,
    PartnerInquiryInput
  >({
    resolver: zodResolver(partnerInquirySchema),
    defaultValues: {
      organization_name: "",
      sector: "",
      contact_name: "",
      contact_role: "",
      email: "",
      phone: "",
      support_types: [],
      message: "",
      consent_privacy: false,
      honeypot: "",
      turnstile_token: "",
    },
    mode: "onChange",
  });

  const { errors } = form.formState;
  const values = form.watch();

  const onSubmit = form.handleSubmit(
    async (data) => {
      setSubmitError(null);
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/partners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
        };

        if (!response.ok || !payload.ok) {
          setSubmitError(
            payload.error ||
              "L'envoi n'a pas pu aboutir. Veuillez vérifier vos informations."
          );
          return;
        }

        setSubmitted(true);
      } catch {
        setSubmitError(
          "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    (invalidErrors) => {
      for (const key of Object.keys(invalidErrors)) {
        const id = PARTNER_FIELD_ID_MAP[key];
        const el = id ? document.getElementById(id) : null;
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
    }
  );

  if (submitted) {
    return (
      <div className="rounded-[18px] border border-[#E6DDF5] bg-white p-7 sm:p-10 shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#065F46]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2A1650]">
          Demande de partenariat reçue
        </h2>
        <p className="mt-3 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
          Merci pour votre démarche. Un e-mail de confirmation vous a été
          envoyé et l&apos;équipe coordinatrice de Campus Innovation Group vous
          recontactera très prochainement.
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link href="/">Retour à l&apos;accueil</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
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
          const headerEl = document.querySelector("header");
          const topLimit = headerEl
            ? Math.max(0, headerEl.getBoundingClientRect().bottom)
            : 0;
          if (rect.top < topLimit + 8 || rect.bottom > window.innerHeight - 16) {
            target.scrollIntoView({ block: "center", behavior: "auto" });
          }
        });
      }}
      className="space-y-6 rounded-[18px] border border-[#E6DDF5] bg-white p-5 sm:p-8 shadow-[0_6px_28px_-12px_rgba(42,22,80,0.09)]"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="organization_name"
          label="Organisation / Entreprise"
          required
          error={errors.organization_name?.message}
        >
          <Input
            id="organization_name"
            enterKeyHint="next"
            aria-invalid={Boolean(errors.organization_name)}
            {...form.register("organization_name")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="sector"
          label="Secteur d'activité"
          required
          error={errors.sector?.message}
        >
          <Input
            id="sector"
            enterKeyHint="next"
            aria-invalid={Boolean(errors.sector)}
            {...form.register("sector")}
            placeholder="Ex. Finance, Santé, Agroalimentaire, Public..."
          />
        </FieldWrapper>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="contact_name"
          label="Nom du contact"
          required
          error={errors.contact_name?.message}
        >
          <Input
            id="contact_name"
            autoComplete="name"
            enterKeyHint="next"
            aria-invalid={Boolean(errors.contact_name)}
            {...form.register("contact_name")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="contact_role"
          label="Fonction"
          required
          error={errors.contact_role?.message}
        >
          <Input
            id="contact_role"
            enterKeyHint="next"
            aria-invalid={Boolean(errors.contact_role)}
            {...form.register("contact_role")}
          />
        </FieldWrapper>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="partner_email"
          label="Adresse e-mail professionnelle"
          required
          error={errors.email?.message}
        >
          <Input
            id="partner_email"
            type="email"
            inputMode="email"
            enterKeyHint="next"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="partner_phone"
          label="Téléphone"
          required
          error={errors.phone?.message}
        >
          <Input
            id="partner_phone"
            type="tel"
            inputMode="tel"
            enterKeyHint="next"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            {...form.register("phone")}
            placeholder="+229 01 XX XX XX XX"
          />
        </FieldWrapper>
      </div>

      <CheckboxGroupField
        name="support_types"
        label="Type de soutien envisagé"
        required
        options={PARTNER_SUPPORT_OPTIONS}
        values={values.support_types}
        onChange={(vals) =>
          form.setValue(
            "support_types",
            vals as (typeof PARTNER_SUPPORT_OPTIONS)[number][],
            { shouldValidate: true }
          )
        }
        error={errors.support_types?.message}
      />

      <FieldWrapper
        id="partner_message"
        label="Message ou problématique à soumettre"
        required
        charCount={{ current: (values.message ?? "").length, max: 2000 }}
        error={errors.message?.message}
      >
        <Textarea
          id="partner_message"
          rows={5}
          maxLength={2000}
          aria-invalid={Boolean(errors.message)}
          {...form.register("message")}
          placeholder="Précisez la nature de votre soutien ou le besoin opérationnel que vous souhaitez soumettre aux équipes..."
        />
      </FieldWrapper>

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="partner_company_fax">Ne pas remplir</label>
        <input
          id="partner_company_fax"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...form.register("honeypot")}
        />
      </div>

      <div className="rounded-[12px] border border-[#E5DFF0] bg-[#F6F4FA] p-4 space-y-2">
        <label
          htmlFor="partner_consent"
          className="flex min-h-[48px] items-start gap-3 text-sm text-[#2A1650] cursor-pointer"
        >
          <Checkbox
            id="partner_consent"
            checked={Boolean(values.consent_privacy)}
            onCheckedChange={(checked) =>
              form.setValue("consent_privacy", checked === true, {
                shouldValidate: true,
              })
            }
            className="mt-0.5"
          />
          <span className="min-w-0 break-words leading-relaxed">
            J&apos;accepte que ces informations soient traitées par Campus
            Innovation Group pour répondre à cette demande de partenariat,
            conformément à la{" "}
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
      </div>

      <TurnstileWidget
        siteKey={turnstileSiteKey}
        onTokenChange={(token) =>
          form.setValue("turnstile_token", token, { shouldValidate: true })
        }
      />

      {submitError && (
        <div
          role="alert"
          className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          {submitError}
        </div>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Envoi en cours...</span>
          </>
        ) : (
          <span>Envoyer la proposition de partenariat</span>
        )}
      </Button>
    </form>
  );
}
