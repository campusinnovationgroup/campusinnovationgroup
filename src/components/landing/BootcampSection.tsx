"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Award, Compass, Hammer, Presentation } from "lucide-react";
import { m } from "framer-motion";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Collapsible } from "@/components/ui/Collapsible";
import { MobileTabs } from "@/components/ui/MobileTabs";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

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

function DayCard({
  item,
  index,
}: {
  item: (typeof BOOTCAMP_DAYS)[number];
  index: number;
}) {
  const { effectiveMode, isMobile, isTouchDevice } = useMotionPreferences();
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const enableDesktopHover =
    effectiveMode === "full" && !isMobile && !isTouchDevice;
  const Icon = item.icon;

  return (
    <MotionReveal
      delay={index * 0.08}
      className="h-full"
    >
      <div
        onPointerMove={(e) => {
          if (!enableDesktopHover) return;
          const r = e.currentTarget.getBoundingClientRect();
          setSpot({
            x: Math.round(((e.clientX - r.left) / r.width) * 100),
            y: Math.round(((e.clientY - r.top) / r.height) * 100),
            active: true,
          });
        }}
        onPointerLeave={() =>
          setSpot((prev) => ({ ...prev, active: false }))
        }
        className="group relative h-full min-w-0 overflow-hidden rounded-[16px] border border-white/15 bg-white/[0.06] p-5 sm:p-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hover:-translate-y-1.5"
      >
        {enableDesktopHover && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: spot.active ? 1 : 0,
              background: `radial-gradient(220px circle at ${spot.x}% ${spot.y}%, rgba(130, 87, 197, 0.28), transparent 70%)`,
            }}
          />
        )}

        <div className="relative flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5C178]">
            {item.day}
          </span>
          <Icon
            className="h-5 w-5 text-[#E5C178] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
            aria-hidden="true"
          />
        </div>
        <h3 className="relative mt-2.5 font-serif text-lg sm:text-xl font-semibold text-white">
          {item.title}
        </h3>
        <p className="relative mt-2 text-sm leading-relaxed text-white/80">
          {item.description}
        </p>
      </div>
    </MotionReveal>
  );
}

export function BootcampSection() {
  const { effectiveMode, isReduced, isHydrated } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement>(null);
  const [dayCount, setDayCount] = useState(3);
  const [swept, setSwept] = useState(false);

  // Compteur de « 0 à 3 jours » à l'entrée dans l'écran (tout en affichant 3 sans JS ou en mode réduit)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !isHydrated || isReduced || effectiveMode !== "full") {
      return;
    }

    let timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setDayCount(0);
            timers = [
              window.setTimeout(() => setDayCount(1), 90),
              window.setTimeout(() => setDayCount(2), 180),
              window.setTimeout(() => setDayCount(3), 280),
            ];
            setSwept(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isHydrated, isReduced, effectiveMode]);

  const cashAmount = siteConfig.prizes.cashPrizeAmount?.trim();
  const displayDayCount = isReduced || effectiveMode !== "full" ? 3 : dayCount;

  return (
    <section
      ref={sectionRef}
      id="bootcamp"
      className="relative scroll-mt-20 overflow-x-clip bg-[#2A1650] py-6 md:py-22 text-white"
    >
      {/* Dégradé violet foncé qui dérive lentement en arrière-plan (mis en pause hors écran) */}
      <ViewportPause className="pointer-events-none absolute inset-0 overflow-hidden">
        {(paused) => (
          <div
            aria-hidden="true"
            className={cn(
              "absolute -inset-12 bg-[radial-gradient(ellipse_at_top_right,rgba(130,87,197,0.24)_0%,rgba(42,22,80,0)_60%),radial-gradient(ellipse_at_bottom_left,rgba(184,134,45,0.12)_0%,rgba(42,22,80,0)_55%)]",
              !paused && effectiveMode === "full" && "cig-gradient-drift"
            )}
          />
        )}
      </ViewportPause>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
            Le bootcamp
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-white">
            <span className="inline-block tabular-nums text-[#E5C178]">
              {displayDayCount}
            </span>{" "}
            jours, {siteConfig.dates.bootcampDatesLabel}
          </h2>
          <p className="mt-1.5 text-xs sm:text-base text-white/80">
            Le temps fort de la phase pilote à l&apos;ENEAM pour passer de
            l&apos;analyse d&apos;un besoin réel à une solution présentable et
            déployable.
          </p>
        </MotionReveal>

        <div className="mt-5 md:mt-10">
          <MobileTabs
            ariaLabel="Programme des 3 jours du bootcamp"
            variant="dark"
            desktopGridClassName="md:grid md:grid-cols-3 md:gap-6"
            items={BOOTCAMP_DAYS.map((item, idx) => ({
              id: item.day.toLowerCase(),
              label: item.day,
              content: <DayCard item={item} index={idx} />,
            }))}
          />
        </div>

        {/* Bloc des récompenses avec reflet doré unique et format compact sur mobile */}
        <MotionReveal delay={0.12} className="mt-5 md:mt-12">
          <div className="relative overflow-hidden rounded-[16px] border border-[#D4A243]/35 bg-white/[0.04] p-4 md:p-8">
            {swept && !isReduced && (
              <m.div
                aria-hidden="true"
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{ duration: 1.05, delay: 0.25, ease: MOTION_EASE.comfort }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#E5C178]/15 to-transparent"
              />
            )}

            <div className="relative flex flex-col gap-3 md:gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#D4A243]/20 text-[#E5C178]">
                  <Award className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <h3 className="min-w-0 flex-1 break-words font-serif text-base sm:text-xl font-semibold text-white">
                  Récompenses pour les 3 meilleurs projets
                </h3>
              </div>
              <Button asChild variant="gold" size="lg" className="hidden md:inline-flex">
                <Link href="/postuler">Postuler</Link>
              </Button>
            </div>

            <div className="relative mt-3.5 md:mt-6 grid gap-2 md:gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {siteConfig.prizes.items.map((reward, rIdx) => (
                <MotionReveal
                  key={reward.id}
                  delay={rIdx * 0.07}
                  className="min-w-0 rounded-[12px] border border-white/10 bg-[#231244] px-3 py-0.5 md:p-4"
                >
                  <Collapsible
                    label={reward.title}
                    mobileOnly
                    variant="dark"
                    iconType="plus"
                    sectionAnchor="bootcamp"
                    badge={
                      reward.id === "cash"
                        ? cashAmount || "à confirmer"
                        : undefined
                    }
                    triggerClassName="min-h-[44px] border-0 bg-transparent px-1 py-1 text-xs sm:text-sm font-semibold hover:bg-white/[0.04]"
                  >
                    <div className="pt-1.5 md:pt-0">
                      <p className="hidden md:block text-sm font-semibold text-white">
                        {reward.title}
                      </p>
                      {reward.id === "cash" && (
                        <p className="mt-1 hidden md:block text-xs font-medium text-[#E5C178]">
                          Montant : {cashAmount || "à confirmer"}
                        </p>
                      )}
                      <p className="mt-1 text-xs leading-relaxed text-white/75">
                        {reward.description}
                      </p>
                    </div>
                  </Collapsible>
                </MotionReveal>
              ))}
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
