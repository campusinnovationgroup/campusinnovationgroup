"use client";

import React, { useState } from "react";
import Link from "next/link";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { TabPanel } from "@/components/ui/TabPanel";
import { InfoDrawer } from "@/components/ui/InfoDrawer";
import { AutoRotator } from "@/components/ui/AutoRotator";
import { CountUp } from "@/components/ui/CountUp";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BootcampSection() {
  const { bootcamp } = homeContent;
  const { effectiveMode } = useMotionPreferences();
  const [rewardIndex, setRewardIndex] = useState(0);

  return (
    <section
      id="bootcamp"
      className="relative scroll-mt-20 overflow-x-clip bg-[#2A1650] py-6 md:py-14 text-white"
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

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5 md:space-y-7">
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

        {/* Onglets Jeudi / Vendredi / Samedi */}
        <TabPanel
          ariaLabel="Programme des trois jours du bootcamp"
          variant="dark"
          items={bootcamp.days.map((day) => ({
            id: day.id,
            label: day.tabLabel,
            content: (
              <div className="rounded-[16px] border border-white/15 bg-white/[0.06] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-white">
                    {day.title}
                  </h3>
                  <ContentIcon
                    name={day.icon}
                    className="h-5 w-5 text-[#E5C178]"
                  />
                </div>
                <ul className="mt-2.5 grid gap-2 sm:grid-cols-3 text-xs sm:text-sm text-white/90">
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

        {/* Style 4 : « Rideau de lumière » (spotlight rotatif sur 4 icônes en une ligne) */}
        <div className="rounded-[16px] border border-[#D4A243]/35 bg-white/[0.04] p-4 md:p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-white">
              <CountUp
                value={bootcamp.rewardsCount}
                className="text-[#E5C178]"
              />{" "}
              projets mis à l&apos;honneur
            </h3>
            <p className="text-[11px] sm:text-xs text-white/75">
              {bootcamp.rewardsNote}
            </p>
          </div>

          <AutoRotator
            count={bootcamp.rewards.length}
            intervalMs={3500}
            activeIndex={rewardIndex}
            onIndexChange={setRewardIndex}
            variant="dark"
            progressStyle="ring"
            compactControls
            label="Distinctions des projets lauréats"
            itemLabels={bootcamp.rewards.map((item) => item.short)}
          >
            {({ activeIndex, isStatic, isHydrated }) => {
              if (isStatic) {
                return (
                  <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {bootcamp.rewards.map((reward) => (
                      <li
                        key={reward.id}
                        className="rounded-[12px] border border-white/15 bg-white/[0.05] p-3"
                      >
                        <div className="flex items-center gap-2">
                          <ContentIcon
                            name={reward.icon}
                            className="h-4 w-4 text-[#E5C178]"
                          />
                          <span className="font-serif text-sm font-semibold text-white">
                            {reward.short}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-white/80">
                          {reward.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                );
              }

              return (
                <div
                  data-rotator-stage="rewards"
                  className="cig-rotator-stage space-y-2.5"
                >
                  {/* Rangée unique de 4 icônes éclairées par un faisceau violet mobile */}
                  <div className="relative grid grid-cols-4 gap-2 overflow-hidden rounded-[14px] border border-white/15 bg-white/[0.05]">
                    <div
                      aria-hidden="true"
                      style={{
                        transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-[radial-gradient(circle_at_center,rgba(130,87,197,0.52)_0%,rgba(111,66,184,0.18)_70%,transparent_100%)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    />
                    {bootcamp.rewards.map((reward, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <button
                          key={reward.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={reward.short}
                          onClick={() => setRewardIndex(idx)}
                          className={cn(
                            "relative z-10 flex min-h-[44px] flex-col items-center justify-center gap-1 py-2 transition-[transform,opacity,color] duration-300 cursor-pointer",
                            active
                              ? "scale-105 opacity-100 text-[#E5C178]"
                              : "scale-95 opacity-40 text-white hover:opacity-75"
                          )}
                        >
                          <ContentIcon name={reward.icon} className="h-4 w-4 shrink-0" />
                          <span className="hidden sm:inline text-[11px] font-medium text-white">
                            {reward.short}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Zone texte à hauteur fixe (aucun saut CLS) */}
                  <div className="grid min-h-[54px] items-center rounded-[12px] border border-white/10 bg-white/[0.04] px-3.5 py-2">
                    {bootcamp.rewards.map((reward, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <div
                          key={reward.id}
                          aria-hidden={!active}
                          inert={isHydrated && !active ? true : undefined}
                          className={cn(
                            "cig-rotator-slide col-start-1 row-start-1 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                            active
                              ? "opacity-100 translate-y-0"
                              : "pointer-events-none opacity-0 translate-y-2 invisible"
                          )}
                        >
                          <p className="font-serif text-sm sm:text-base font-semibold text-[#E5C178]">
                            {reward.short}
                          </p>
                          <p className="text-xs sm:text-sm text-white/85">
                            {reward.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }}
          </AutoRotator>
        </div>
      </div>
    </section>
  );
}
