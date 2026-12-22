import React from "react";
import { ArrowLeftRight, Building2, Rocket } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const OBSERVATIONS = [
  {
    icon: ArrowLeftRight,
    title: "Université ↔ problèmes réels",
    description:
      "Les étudiants développent des compétences techniques et analytiques solides, mais travaillent rarement sur des problématiques concrètes issues du terrain béninois.",
  },
  {
    icon: Building2,
    title: "Université ↔ organisations",
    description:
      "Les entreprises, administrations et institutions publiques peinent à identifier les talents universitaires capables de concevoir des réponses adaptées à leurs besoins.",
  },
  {
    icon: Rocket,
    title: "Projet ↔ déploiement",
    description:
      "Trop de mémoires, de prototypes et d'initiatives étudiantes s'arrêtent après la soutenance, faute de méthode d'expérimentation, d'encadrement et de passerelles.",
  },
] as const;

export function ProblemSection() {
  return (
    <section className="bg-[#F6F4FA] py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Le constat
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Des compétences d&apos;un côté, des problèmes de l&apos;autre.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {OBSERVATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="min-w-0 rounded-[16px] border border-[#E6DDF5] bg-white p-6 shadow-[0_4px_20px_-8px_rgba(42,22,80,0.08)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F6F4FA] text-[#6F42B8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-[#2A1650]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#6B6577]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>

        <p className="mx-auto mt-12 max-w-[70ch] text-center font-serif text-lg sm:text-xl font-medium text-[#2A1650]">
          « Le véritable défi n&apos;est pas l&apos;absence d&apos;idées, mais
          l&apos;absence d&apos;un mécanisme pour les transformer en projets
          concrets. »
        </p>
      </RevealOnScroll>
    </section>
  );
}
