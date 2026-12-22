import React from "react";
import Link from "next/link";
import { ArrowRight, Banknote, Gift, UserCheck, Target } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const SUPPORT_WAYS = [
  {
    icon: Banknote,
    title: "Financement",
    description:
      "Soutenir l'organisation du bootcamp, le prototypage des équipes et les bourses d'amorçage.",
  },
  {
    icon: Gift,
    title: "Prix et lots",
    description:
      "Récompenser les projets les plus aboutis par des dotations financières, matérielles ou logicielles.",
  },
  {
    icon: UserCheck,
    title: "Mentors et experts",
    description:
      "Mettre à disposition des dirigeants, cadres ou spécialistes métiers pour guider les étudiants.",
  },
  {
    icon: Target,
    title: "Problème réel à résoudre",
    description:
      "Soumettre une problématique opérationnelle vécue dans votre organisation pour en faire un sujet de projet.",
  },
] as const;

export function PartnersSection() {
  return (
    <section id="partenaires" className="scroll-mt-20 bg-white py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              Pour les entreprises et institutions
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
              Associez votre organisation à des talents formés sur vos réalités.
            </h2>
          </div>

          <Button asChild size="lg" variant="outline">
            <Link href="/partenaires">
              <span>Devenir partenaire</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_WAYS.map((way) => {
            const Icon = way.icon;
            return (
              <div
                key={way.title}
                className="min-w-0 rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white border border-[#E6DDF5] text-[#6F42B8]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 font-serif text-base font-semibold text-[#2A1650]">
                  {way.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6B6577]">
                  {way.description}
                </p>
              </div>
            );
          })}
        </div>

        {siteConfig.partners.length > 0 && (
          <div className="mt-10 border-t border-[#EFEAF7] pt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6577]">
              Partenaires confirmés
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              {siteConfig.partners.map((partner) => (
                <div
                  key={partner.id}
                  className="rounded-[12px] border border-[#E6DDF5] bg-white px-4 py-2.5 text-sm font-medium text-[#2A1650]"
                >
                  {partner.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </RevealOnScroll>
    </section>
  );
}
