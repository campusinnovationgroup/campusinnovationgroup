import React from "react";
import {
  Briefcase,
  HeartPulse,
  Sprout,
  Landmark,
  GraduationCap,
  Scale,
  Leaf,
  Layers,
} from "lucide-react";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const DOMAINS = [
  {
    icon: Briefcase,
    title: "Gestion & Finance",
    subtitle: "Gestion d'entreprise, gestion des risques, fintech",
  },
  {
    icon: HeartPulse,
    title: "Santé",
    subtitle: "Accès aux soins, prévention, organisation sanitaire",
  },
  {
    icon: Sprout,
    title: "Agriculture",
    subtitle: "Chaînes de valeur, transformation, logistique rurale",
  },
  {
    icon: Landmark,
    title: "Administration",
    subtitle: "Services aux usagers, gestion documentaire, efficacité",
  },
  {
    icon: GraduationCap,
    title: "Éducation",
    subtitle: "Insertion, pédagogie, outils d'apprentissage",
  },
  {
    icon: Scale,
    title: "Droit",
    subtitle: "Conformité, accès à l'information juridique, contrats",
  },
  {
    icon: Leaf,
    title: "Énergie & Environnement",
    subtitle: "Gestion des déchets, efficacité énergétique, climat",
  },
  {
    icon: Layers,
    title: "Autres domaines",
    subtitle: "Commerce, artisanat, transport, culture, services locaux",
  },
] as const;

export function DomainsSection() {
  return (
    <section id="domaines" className="scroll-mt-20 bg-white py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Domaines ciblés
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Des solutions ancrées dans les réalités économiques et sociales.
          </h2>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOMAINS.map((domain) => {
            const Icon = domain.icon;
            return (
              <div
                key={domain.title}
                className="min-w-0 rounded-[14px] border border-[#E6DDF5] bg-white p-5 transition-colors hover:border-[#6F42B8]/50 hover:bg-[#FBF9FE]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F6F4FA] text-[#6F42B8]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 font-serif text-base font-semibold text-[#2A1650]">
                  {domain.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#6B6577]">
                  {domain.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        <p className="mt-8 rounded-[12px] border border-[#E5DFF0] bg-[#F6F4FA] px-5 py-3.5 text-sm text-[#2A1650]">
          Tous les domaines sont acceptés, dès lors que le projet répond à un
          problème réel. Un projet n&apos;est pas obligatoirement numérique.
        </p>
      </RevealOnScroll>
    </section>
  );
}
