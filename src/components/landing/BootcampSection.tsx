import React from "react";
import Link from "next/link";
import { Award, Compass, Hammer, Presentation } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const BOOTCAMP_DAYS = [
  {
    day: "Jeudi",
    title: "Comprendre le problème",
    icon: Compass,
    description:
      "Cadrage des problématiques réelles, formation des équipes complémentaires et analyse terrain avec les référents.",
  },
  {
    day: "Vendredi",
    title: "Construire et tester",
    icon: Hammer,
    description:
      "Conception de la solution, prototypage rapide ou maquettage opérationnel avec l'appui des mentors et experts.",
  },
  {
    day: "Samedi",
    title: "Convaincre",
    icon: Presentation,
    description:
      "Préparation des présentations, pitch devant le jury, retours constructifs et remise des prix aux lauréats.",
  },
] as const;

export function BootcampSection() {
  const cashAmount = siteConfig.prizes.cashPrizeAmount?.trim();

  return (
    <section
      id="bootcamp"
      className="scroll-mt-20 bg-[#2A1650] py-16 sm:py-22 text-white"
    >
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
            Le bootcamp
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-white">
            3 jours, {siteConfig.dates.bootcampDatesLabel}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/80">
            Le temps fort de la phase pilote à l&apos;ENEAM pour passer de
            l&apos;analyse d&apos;un besoin réel à une solution présentable et
            déployable.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {BOOTCAMP_DAYS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.day}
                className="min-w-0 rounded-[16px] border border-white/15 bg-white/[0.06] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5C178]">
                    {item.day}
                  </span>
                  <Icon className="h-5 w-5 text-[#E5C178]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-[16px] border border-[#D4A243]/35 bg-white/[0.04] p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#D4A243]/20 text-[#E5C178]">
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="min-w-0 flex-1 break-words font-serif text-xl font-semibold text-white">
                Récompenses pour les 3 meilleurs projets
              </h3>
            </div>
            <Button asChild variant="gold" size="lg">
              <Link href="/postuler">Postuler</Link>
            </Button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.prizes.items.map((reward) => (
              <div
                key={reward.id}
                className="min-w-0 rounded-[12px] border border-white/10 bg-[#231244] p-4"
              >
                <p className="text-sm font-semibold text-white">
                  {reward.title}
                </p>
                {reward.id === "cash" && (
                  <p className="mt-1 text-xs font-medium text-[#E5C178]">
                    Montant : {cashAmount || "à confirmer"}
                  </p>
                )}
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                  {reward.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
