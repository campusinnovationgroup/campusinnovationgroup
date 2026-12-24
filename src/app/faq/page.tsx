import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "FAQ — Questions fréquentes",
  description:
    "Toutes les réponses sur le bootcamp Campus Innovation Group à l'ENEAM (éligibilité, gratuité, propriété du projet et calendrier).",
  alternates: {
    canonical: `${siteConfig.url}/faq`,
  },
};

export default function FaqPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu-principal" className="flex-1 bg-[#F6F4FA] pt-24 pb-16 sm:pt-28 sm:pb-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </Link>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              Questions fréquentes
            </p>
            <h1 className="font-serif text-[clamp(1.6rem,2.6vw+0.8rem,2.4rem)] font-semibold leading-tight text-[#2A1650]">
              Tout savoir sur le bootcamp CIG.
            </h1>
            <p className="max-w-[65ch] text-sm sm:text-base text-[#4F485F]">
              Retrouvez les réponses essentielles pour préparer votre candidature
              à l&apos;ENEAM avant le {siteConfig.dates.applicationDeadlineShortLabel}.
            </p>
          </div>

          <FaqAccordion />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/postuler">
                <span>Postuler</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
              <Link href="/programme">Voir le programme détaillé</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
