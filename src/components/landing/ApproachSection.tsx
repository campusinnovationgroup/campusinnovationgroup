import React from "react";
import { siteConfig } from "@/config/site";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const PIPELINE_STEPS = [
  {
    code: "Explore",
    summary:
      "Qualifier un problème réel auprès des acteurs concernés et comprendre ses causes.",
  },
  {
    code: "Build",
    summary:
      "Structurer une équipe pluridisciplinaire et concevoir une première réponse concrète.",
  },
  {
    code: "Test",
    summary:
      "Confronter le prototype ou la maquette aux contraintes réelles et aux utilisateurs.",
  },
  {
    code: "Validate",
    summary:
      "Mesurer l'utilité, ajuster le modèle et valider la faisabilité avec des experts.",
  },
  {
    code: "Deploy",
    summary:
      "Déployer la solution au sein de l'organisation partenaire ou sur le terrain.",
  },
  {
    code: "Venture",
    summary:
      "Accompagner la structuration en startup universitaire viable quand le potentiel existe.",
  },
] as const;

export function ApproachSection() {
  return (
    <section id="programme" className="scroll-mt-20 bg-white py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8E6316]">
            Notre réponse
          </p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Un mécanisme structuré, du terrain jusqu&apos;au déploiement.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B6577]">
            La phase pilote se déploie sur un semestre à l&apos;ENEAM, à
            l&apos;initiative de{" "}
            <span className="font-medium text-[#2A1650]">
              {siteConfig.governance.coInitiators.join(" et ")}
            </span>
            , avant une 2e édition ouverte à d&apos;autres écoles pour tester des
            MVP et mobiliser des financements.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Ligne de liaison horizontale sur desktop */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-5 left-6 right-6 h-[2px] bg-[#E5DFF0]"
          />

          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
            {PIPELINE_STEPS.map((step, index) => (
              <li
                key={step.code}
                className="relative flex flex-col rounded-[14px] border border-[#EFEAF7] bg-[#FBF9FE] p-5 lg:border-0 lg:bg-transparent lg:p-0"
              >
                <div className="relative z-10 flex items-center gap-3 lg:flex-col lg:items-start">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#6F42B8] bg-white text-xs font-bold text-[#6F42B8]">
                    0{index + 1}
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-[#2A1650] lg:mt-3">
                    {step.code}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#6B6577]">
                  {step.summary}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 rounded-[14px] border border-[#E5DFF0] bg-[#F6F4FA] px-6 py-4 text-center">
          <p className="text-sm sm:text-base font-medium text-[#2A1650]">
            Un problème réel d&apos;abord, pas un simple concours d&apos;idées.
          </p>
        </div>
      </RevealOnScroll>
    </section>
  );
}
