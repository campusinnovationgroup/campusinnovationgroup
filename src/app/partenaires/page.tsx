import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PartnerForm } from "@/components/forms/PartnerForm";

export const metadata: Metadata = {
  title: "Devenir partenaire",
  description:
    "Entreprises et institutions : soutenez Campus Innovation Group par le financement, les prix, le mentorat ou la soumission d'un problème réel.",
};

export const dynamic = "force-dynamic";

export default function PartenairesPage() {
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.TURNSTILE_SITE_KEY ||
    "";
  return (
    <>
      <SiteHeader />
      <main
        id="contenu-principal"
        className="flex-1 bg-[#F6F4FA] pt-28 pb-16 sm:pt-32 sm:pb-24"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour à l&apos;accueil</span>
          </Link>

          <div className="mt-4 mb-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              Partenariats entreprises &amp; institutions
            </p>
            <h1 className="font-serif text-[clamp(1.65rem,2.5vw+0.85rem,2.25rem)] font-semibold text-[#2A1650]">
              Contribuer au programme pilote CIG
            </h1>
            <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
              Soumettez une problématique réelle rencontrée par votre
              organisation, proposez un accompagnement d&apos;experts, dotez les
              lauréats ou soutenez financièrement l&apos;initiative à l&apos;ENEAM.
            </p>
          </div>

          <PartnerForm turnstileSiteKey={turnstileSiteKey} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
