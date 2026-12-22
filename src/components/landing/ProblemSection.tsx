"use client";

import React from "react";
import { ArrowLeftRight, Building2, Rocket } from "lucide-react";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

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

function DashedBreakConnector() {
  return (
    <MotionReveal variant="fadeIn" className="w-full">
      <svg
        viewBox="0 0 80 16"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none h-4 w-full text-[#8257C5]"
      >
        <line
          x1="2"
          y1="8"
          x2="31"
          y2="8"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <line
          x1="78"
          y1="8"
          x2="49"
          y2="8"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
    </MotionReveal>
  );
}

export function ProblemSection() {
  return (
    <section className="overflow-x-clip bg-[#F6F4FA] py-6 md:py-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Le constat
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Des compétences d&apos;un côté, des problèmes de l&apos;autre.
          </h2>
        </MotionReveal>

        <div className="relative mt-4 md:mt-10">
          {/* Lignes pointillées animées illustrant la rupture entre les blocs (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:grid md:grid-cols-3 md:gap-6 absolute inset-x-0 top-10 z-0 px-8"
          >
            <div className="flex justify-end translate-x-[calc(50%+0.75rem)] w-12 ml-auto">
              <DashedBreakConnector />
            </div>
            <div className="flex justify-end translate-x-[calc(50%+0.75rem)] w-12 ml-auto">
              <DashedBreakConnector />
            </div>
          </div>

          <MobileCarousel
            label="Les trois déconnexions constatées"
            itemLabels={OBSERVATIONS.map((item) => item.title)}
            desktopGridClassName="md:grid md:grid-cols-3 md:gap-6"
          >
            {OBSERVATIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <MotionReveal
                  key={item.title}
                  as="article"
                  variant="tiltReset"
                  rotateDeg={idx % 2 === 0 ? -2 : 2}
                  delay={idx * 0.08}
                  className="relative z-10 h-full min-w-0 rounded-[16px] border border-[#E6DDF5] bg-white p-5 sm:p-6 shadow-[0_4px_20px_-8px_rgba(42,22,80,0.08)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F6F4FA] text-[#6F42B8]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3.5 font-serif text-base sm:text-lg font-semibold text-[#2A1650]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#6B6577]">
                    {item.description}
                  </p>
                </MotionReveal>
              );
            })}
          </MobileCarousel>
        </div>

        {/* Phrase d'accroche avec surlignage violet clair qui se remplit derrière les mots clés */}
        <MotionReveal delay={0.12} className="mx-auto mt-4 md:mt-12 max-w-[70ch] text-center">
          <p className="font-serif text-[15px] leading-snug sm:text-xl sm:leading-relaxed font-medium text-[#2A1650]">
            « Le véritable défi n&apos;est pas l&apos;absence d&apos;idées, mais{" "}
            <span className="relative inline-block px-1">
              <MotionReveal
                as="span"
                variant="growX"
                aria-hidden="true"
                className="block absolute inset-x-0 bottom-0.5 top-1 origin-left rounded bg-[#8257C5]/18"
              />
              <span className="relative">l&apos;absence d&apos;un mécanisme</span>
            </span>{" "}
            pour les transformer en projets concrets. »
          </p>
        </MotionReveal>
      </div>
    </section>
  );
}
