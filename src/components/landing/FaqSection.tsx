"use client";

import React, { useEffect, useId, useState } from "react";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { ShowMore } from "@/components/ui/ShowMore";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function FaqSection() {
  const { isMobile, compactMobile } = useMotionPreferences();
  const [openIds, setOpenIds] = useState<string[]>(["code"]);
  const baseId = useId();

  const faqItems = [
    {
      id: "code",
      question: "Faut-il savoir coder ?",
      answer:
        "Non. Un projet n'est pas obligatoirement numérique, et les équipes réunissent des profils complémentaires : gestion, finance, santé, droit, terrain, organisation et technique.",
    },
    {
      id: "startup",
      question: "Faut-il avoir une startup ?",
      answer:
        "Non. Vous pouvez candidater sans entreprise existante et même sans idée précise : l'essentiel est la volonté de résoudre un problème concret.",
    },
    {
      id: "gratuit",
      question: "Est-ce payant ?",
      answer:
        "Non. La participation à la phase pilote et au bootcamp est entièrement gratuite pour les étudiants sélectionnés.",
    },
    {
      id: "eligibilite",
      question: "Qui peut candidater ?",
      answer:
        "Tout étudiant inscrit à l'ENEAM (Université d'Abomey-Calavi), quel que soit son niveau d'études ou sa filière. La 2e édition s'ouvrira ensuite à d'autres établissements.",
    },
    {
      id: "propriete",
      question: "Que devient mon projet ?",
      answer:
        "Il reste le vôtre : aucune prise de participation automatique pour Campus Innovation Group. Une charte écrite claire est signée avant le bootcamp.",
    },
    {
      id: "resultats",
      question: "Quand sont les résultats ?",
      answer: `Les réponses de sélection sont communiquées au plus tard le ${siteConfig.dates.selectionResultsLabel}, avec confirmation de participation avant le ${siteConfig.dates.participantConfirmationLabel}.`,
    },
  ];

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "faq") {
        setOpenIds((prev) => (prev.length > 0 ? prev : ["code"]));
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      // Accordéon exclusif sur mobile (< 768px) : une seule question ouverte à la fois
      if (compactMobile && isMobile) {
        return exists ? [] : [id];
      }
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  return (
    <section
      id="faq"
      className="scroll-mt-20 overflow-x-clip bg-[#F6F4FA] py-6 md:py-22"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Questions fréquentes
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Informations pratiques avant de candidater
          </h2>
        </MotionReveal>

        <div className="mt-4 md:mt-10">
          <ShowMore
            initialMobileCount={4}
            moreLabel="Voir toutes les questions (2 autres)"
            lessLabel="Réduire les questions"
            sectionAnchor="faq"
            gridClassName="grid gap-2 md:gap-3"
          >
            {faqItems.map((item) => {
              const isOpen = openIds.includes(item.id);
              const panelId = `${baseId}-faq-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "rounded-[14px] border bg-white px-4 sm:px-5 transition-colors duration-200",
                    isOpen ? "border-[#6F42B8]/40" : "border-[#E5DFF0]"
                  )}
                >
                  <h3 className="m-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-4 py-2 md:py-3 text-left font-serif text-[15px] sm:text-lg font-medium text-[#2A1650] transition-colors hover:text-[#6F42B8] cursor-pointer active:scale-[0.99]"
                    >
                      <span className="min-w-0 break-words leading-snug">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xl font-normal text-[#6F42B8] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          isOpen ? "rotate-45" : "rotate-0"
                        )}
                      >
                        +
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    data-open={isOpen ? "true" : "false"}
                    className={cn(
                      "cig-collapsible-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div
                      className={cn(
                        "cig-collapsible-inner overflow-hidden transition-[opacity,transform] duration-300",
                        isOpen
                          ? "visible opacity-100 translate-y-0"
                          : "invisible opacity-0 -translate-y-1"
                      )}
                    >
                      <p className="max-w-[70ch] pb-4 text-sm sm:text-[15px] leading-relaxed text-[#6B6577]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </ShowMore>
        </div>
      </div>
    </section>
  );
}
