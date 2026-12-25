"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { homeContent } from "@/content/fr";
import { TabPanel } from "@/components/ui/TabPanel";
import { InfoDrawer } from "@/components/ui/InfoDrawer";
import { AutoRotator } from "@/components/ui/AutoRotator";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function RewardsDetailStage({
  activeIndex,
  onIndexChange,
  isManualOnly,
}: {
  activeIndex: number;
  onIndexChange: (idx: number) => void;
  isManualOnly: boolean;
}) {
  const { rewards } = homeContent.bootcamp;
  const trackRef = useRef<HTMLDivElement>(null);
  const programmaticScrollRef = useRef(false);

  useEffect(() => {
    if (!isManualOnly) return;
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[activeIndex] as HTMLElement | undefined;
    if (!child) return;
    const targetLeft = child.offsetLeft - el.offsetLeft;
    if (Math.abs(el.scrollLeft - targetLeft) < 4) return;
    programmaticScrollRef.current = true;
    el.scrollTo({ left: targetLeft, behavior: "auto" });
    const t = window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 60);
    return () => window.clearTimeout(t);
  }, [activeIndex, isManualOnly]);

  const handleScroll = () => {
    if (!isManualOnly || programmaticScrollRef.current) return;
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.max(
      0,
      Math.min(rewards.length - 1, Math.round(el.scrollLeft / el.clientWidth))
    );
    if (idx !== activeIndex) {
      onIndexChange(idx);
    }
  };

  if (isManualOnly) {
    return (
      <div
        ref={trackRef}
        tabIndex={0}
        aria-label="Détails des distinctions (défilement horizontal)"
        onScroll={handleScroll}
        className="cig-rotator-stage no-scrollbar mt-2 flex overflow-x-auto snap-x snap-mandatory rounded-[10px] border border-white/15 bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-[#E5C178]"
      >
        {rewards.map((reward, idx) => {
          const active = idx === activeIndex;
          return (
            <div
              key={reward.id}
              aria-hidden={!active}
              inert={!active}
              className="cig-rotator-slide w-full shrink-0 snap-center px-3 py-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
            >
              <span className="font-serif text-xs sm:text-sm font-semibold text-[#E5C178]">
                {reward.short} :
              </span>
              <span
                className={cn(
                  "cig-rotator-desc text-xs sm:text-sm text-white/90 leading-snug",
                  !active && "hidden"
                )}
              >
                {reward.detail}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="cig-rotator-stage mt-2 grid grid-cols-1 rounded-[10px] border border-white/15 bg-white/[0.05] px-3 py-2">
      {rewards.map((reward, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={reward.id}
            aria-hidden={!active}
            inert={!active}
            className={cn(
              "cig-rotator-slide col-start-1 row-start-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 transition-opacity duration-150",
              active
                ? "visible opacity-100"
                : "invisible pointer-events-none opacity-0"
            )}
          >
            <span className="font-serif text-xs sm:text-sm font-semibold text-[#E5C178]">
              {reward.short} :
            </span>
            <span
              className={cn(
                "cig-rotator-desc text-xs sm:text-sm text-white/90 leading-snug",
                !active && "hidden"
              )}
            >
              {reward.detail}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function BootcampSection() {
  const { bootcamp } = homeContent;
  const [rewardIndex, setRewardIndex] = useState(0);

  return (
    <section
      id="bootcamp"
      className="relative scroll-mt-20 overflow-x-clip bg-[#2A1650] py-5 md:py-12 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
              {bootcamp.eyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-[clamp(1.3rem,2.2vw+0.7rem,1.95rem)] font-semibold text-white">
              <span className="text-[#E5C178]">{bootcamp.countValue}</span>{" "}
              jours pour passer à l&apos;action.
            </h2>
            <p className="mt-0.5 text-xs sm:text-base text-white/80">
              {bootcamp.subtitle}
            </p>
          </div>

          <InfoDrawer
            eyebrow="Programme détaillé"
            triggerLabel={bootcamp.drawerTrigger}
            title={bootcamp.drawerTitle}
            variant="dark"
            triggerVariant="link"
            footer={
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="flex-1 sm:flex-none">
                  <Link href="/postuler">Postuler</Link>
                </Button>
                <Link
                  href="/programme"
                  className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-[#6F42B8] underline underline-offset-4 hover:text-[#2A1650]"
                >
                  Page programme
                </Link>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[#F6F4FA] px-3 py-1 text-xs font-semibold text-[#6F42B8]">
                  28–30 janvier 2027
                </span>
                <span className="rounded-full bg-[#F6F4FA] px-3 py-1 text-xs font-semibold text-[#2A1650]">
                  ENEAM · Gratuit
                </span>
                <span className="rounded-full bg-[#FEF7E8] px-3 py-1 text-xs font-semibold text-[#78520E]">
                  3 jours immersifs
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#4F485F]">
                {bootcamp.drawerIntro}
              </p>

              <div className="space-y-3">
                {bootcamp.days.map((day, idx) => (
                  <article
                    key={day.id}
                    className="rounded-[16px] border border-[#E6DDF5] bg-[#FBF9FE] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78520E]">
                        Jour {idx + 1} · {day.tabLabel}
                      </span>
                      <ContentIcon
                        name={day.icon}
                        className="h-4 w-4 text-[#6F42B8]"
                      />
                    </div>
                    <h4 className="mt-1 font-serif text-base font-semibold text-[#2A1650]">
                      {day.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-[#4F485F]">
                      {day.drawerDetail}
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {day.bullets.map((b) => (
                        <li
                          key={b}
                          className="rounded-full border border-[#E6DDF5] bg-white px-2.5 py-0.5 text-xs font-medium text-[#2A1650]"
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </InfoDrawer>
        </div>

        <TabPanel
          ariaLabel="Programme des trois jours du bootcamp"
          variant="dark"
          items={bootcamp.days.map((day) => ({
            id: day.id,
            label: day.tabLabel,
            content: (
              <div className="rounded-[14px] border border-white/15 bg-white/[0.06] p-3.5 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C178]">
                      {day.tabLabel}
                    </span>
                    <h3 className="font-serif text-base sm:text-xl font-semibold text-white">
                      {day.title}
                    </h3>
                  </div>
                  <ContentIcon
                    name={day.icon}
                    className="h-4 w-4 sm:h-5 sm:w-5 text-[#E5C178]"
                  />
                </div>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-3 text-xs sm:text-sm text-white/90">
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

        {/* Distinctions fusionnées : une ligne d'icônes + même format compact en mode normal et réduit */}
        <div className="rounded-[14px] border border-[#D4A243]/35 bg-white/[0.04] p-3 sm:p-4 space-y-2.5">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-serif text-sm sm:text-base font-semibold text-white">
              <span className="text-[#E5C178]">{bootcamp.rewardsCount}</span>{" "}
              projets mis à l&apos;honneur
            </h3>
          </div>

          <AutoRotator
            count={bootcamp.rewards.length}
            intervalMs={3500}
            label="Distinctions des projets lauréats"
            itemLabels={bootcamp.rewards.map((r) => r.short)}
            activeIndex={rewardIndex}
            onIndexChange={setRewardIndex}
            variant="dark"
            progressStyle="ring"
            showDots
            compactControls
          >
            {({ activeIndex, isManualOnly }) => (
              <div className="space-y-2">
                <div
                  role="group"
                  aria-label="Choisir une distinction"
                  className="grid grid-cols-4 gap-2 sm:gap-3"
                >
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
                          "flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-[12px] border px-1.5 py-2 text-center transition-colors duration-150 cursor-pointer",
                          active
                            ? "border-[#E5C178] bg-[#6F42B8]/45 text-white shadow-[0_0_24px_-6px_rgba(130,87,197,0.75)]"
                            : "border-white/15 bg-white/[0.04] text-white/80 opacity-65 hover:opacity-95"
                        )}
                      >
                        <ContentIcon
                          name={reward.icon}
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            active ? "text-[#E5C178]" : "text-white/75"
                          )}
                        />
                        <span className="w-full truncate text-[11px] font-medium">
                          {reward.short}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <RewardsDetailStage
                  activeIndex={activeIndex}
                  onIndexChange={setRewardIndex}
                  isManualOnly={isManualOnly}
                />
              </div>
            )}
          </AutoRotator>

          <p className="text-[11px] sm:text-xs text-white/80">
            {bootcamp.rewardsNote}
          </p>
        </div>
      </div>
    </section>
  );
}
