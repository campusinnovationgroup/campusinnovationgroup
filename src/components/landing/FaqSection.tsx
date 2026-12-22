import React from "react";
import { siteConfig } from "@/config/site";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function FaqSection() {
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

  return (
    <section id="faq" className="scroll-mt-20 bg-[#F6F4FA] py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8E6316]">
            Questions fréquentes
          </p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
            Informations pratiques avant de candidater
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-10 space-y-3">
          {faqItems.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </RevealOnScroll>
    </section>
  );
}
