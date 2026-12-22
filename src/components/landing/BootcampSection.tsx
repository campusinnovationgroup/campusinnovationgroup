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
    title: "Comprendre",
    icon: Compass,
    points: [
      "Choisir un vrai problème",
      "Former l'équipe",
      "Écouter des entrepreneurs",
    ],
  },
  {
    day: "Vendredi",
    title: "Construire",
    icon: Hammer,
    points: [
      "Concevoir la solution",
      "Tester auprès d'utilisateurs",
      "Être coaché par des mentors",
    ],
  },
  {
    day: "Samedi",
    title: "Convaincre",
    icon: Presentation,
    points: [
      "Préparer le pitch",
      "Passer devant le jury",
      "Découvrir les projets lauréats",
    ],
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
    <MotionReveal delay={index * 0.08} className="h-full">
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
        className="group relative h-full min-w-0 overflow-hidden rounded-[16px] border border-white/15 bg-white/[0.06] p-4 sm:p-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hover:-translate-y-1.5"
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
        <h3 className="relative mt-2 font-serif text-lg sm:text-xl font-semibold text-white">
          {item.title}
        </h3>
        <ul className="relative mt-2.5 space-y-1.5 text-xs sm:text-sm text-white/85">
          {item.points.map((pt) => (
            <li key={pt} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5C178]"
              />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>
    </MotionReveal>
  );
}

export function BootcampSection() {
  const { effectiveMode, isReduced, isHydrated } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement>(null);
  const [dayCount, setDayCount] = useState(3);
  const [swept, setSwept] = useState(false);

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

  const displayDayCount = isReduced || effectiveMode !== "full" ? 3 : dayCount;

  return (
    <section
      ref={sectionRef}
      id="bootcamp"
      className="relative scroll-mt-20 overflow-x-clip bg-[#2A1650] py-6 md:py-18 text-white"
    >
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
          <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-white">
            <span className="inline-block tabular-nums text-[#E5C178]">
              {displayDayCount}
            </span>{" "}
            jours pour passer à l&apos;action.
          </h2>
        </MotionReveal>

        <div className="mt-4 md:mt-8">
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

        {/* Bloc récompenses sans aucune mention financière */}
        <MotionReveal delay={0.12} className="mt-5 md:mt-10">
          <div className="relative overflow-hidden rounded-[16px] border border-[#D4A243]/35 bg-white/[0.04] p-4 md:p-7">
            {swept && !isReduced && (
              <m.div
                aria-hidden="true"
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{ duration: 1.05, delay: 0.25, ease: MOTION_EASE.comfort }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#E5C178]/15 to-transparent"
              />
            )}

            <div className="relative flex flex-col gap-3 md:gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#D4A243]/20 text-[#E5C178]">
                  <Award className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <h3 className="min-w-0 flex-1 break-words font-serif text-base sm:text-xl font-semibold text-white">
                  3 projets mis à l&apos;honneur
                </h3>
              </div>
              <Button asChild variant="gold" size="lg" className="hidden md:inline-flex">
                <Link href="/postuler">Postuler</Link>
              </Button>
            </div>

            <div className="relative mt-3.5 md:mt-5 grid gap-2 md:gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {siteConfig.rewards.map((reward, rIdx) => (
                <MotionReveal
                  key={reward.id}
                  delay={rIdx * 0.06}
                  className="min-w-0 rounded-[12px] border border-white/10 bg-[#231244] px-3 py-0.5 md:p-4"
                >
                  <Collapsible
                    label={reward.title}
                    mobileOnly
                    variant="dark"
                    iconType="plus"
                    sectionAnchor="bootcamp"
                    triggerClassName="min-h-[44px] border-0 bg-transparent px-1 py-1 text-xs sm:text-sm font-semibold hover:bg-white/[0.04]"
                  >
                    <div className="pt-1 pb-1.5 md:p-0">
                      <p className="hidden md:block text-sm font-semibold text-white">
                        {reward.title}
                      </p>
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
