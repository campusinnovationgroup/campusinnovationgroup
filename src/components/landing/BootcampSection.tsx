"use client";

import React, { useState } from "react";
import Link from "next/link";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { TabPanel } from "@/components/ui/TabPanel";
import { InfoDrawer } from "@/components/ui/InfoDrawer";
import { RevealCard } from "@/components/ui/RevealCard";
import { CountUp } from "@/components/ui/CountUp";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BootcampSection() {
  const { bootcamp } = homeContent;
  const { effectiveMode } = useMotionPreferences();
  const [openRewardId, setOpenRewardId] = useState<string | null>(null);

  return (
    <section
      id="bootcamp"
      className="relative scroll-mt-20 overflow-x-clip bg-[#2A1650] py-6 md:py-16 text-white"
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

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5 md:space-y-8">
        <MotionReveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
              {bootcamp.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-white">
              <CountUp
                value={bootcamp.countValue}
                className="text-[#E5C178]"
              />{" "}
              jours pour passer à l&apos;action.
            </h2>
            <p className="mt-1 text-xs sm:text-base text-white/80">
              {bootcamp.subtitle}
            </p>
          </div>

          <InfoDrawer
            triggerLabel={bootcamp.drawerTrigger}
            title={bootcamp.drawerTitle}
            variant="dark"
          >
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#6B6577]">
                {bootcamp.drawerIntro}
              </p>
              <div className="space-y-3">
                {bootcamp.days.map((day) => (
                  <div
                    key={day.id}
                    className="rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] p-4"
                  >
                    <h4 className="font-serif text-base font-semibold text-[#2A1650]">
                      {day.tabLabel} · {day.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-[#6B6577]">
                      {day.drawerDetail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/postuler">Postuler</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/programme">Page programme</Link>
                </Button>
              </div>
            </div>
          </InfoDrawer>
        </MotionReveal>

        {/* Onglets animés (Jeudi / Vendredi / Samedi) avec 3 puces courtes par onglet */}
        <TabPanel
          ariaLabel="Programme des trois jours du bootcamp"
          variant="dark"
          items={bootcamp.days.map((day) => ({
            id: day.id,
            label: day.tabLabel,
            content: (
              <div className="rounded-[16px] border border-white/15 bg-white/[0.06] p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-white">
                    {day.title}
                  </h3>
                  <ContentIcon
                    name={day.icon}
                    className="h-5 w-5 text-[#E5C178]"
                  />
                </div>
                <ul className="mt-3 grid gap-2 sm:grid-cols-3 text-xs sm:text-sm text-white/90">
                  {day.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5C178]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          }))}
        />

        {/* Récompenses : 4 cartes icône + mot-clé, détail au toucher / clavier / survol */}
        <div className="rounded-[16px] border border-[#D4A243]/35 bg-white/[0.04] p-4 md:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-white">
              <CountUp
                value={bootcamp.rewardsCount}
                className="text-[#E5C178]"
              />{" "}
              projets mis à l&apos;honneur
            </h3>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {bootcamp.rewards.map((reward) => (
              <RevealCard
                key={reward.id}
                id={reward.id}
                short={reward.short}
                detail={reward.detail}
                icon={<ContentIcon name={reward.icon} className="h-4 w-4" />}
                open={openRewardId === reward.id}
                onOpen={() => setOpenRewardId(reward.id)}
                onClose={() => setOpenRewardId(null)}
                variant="dark"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
