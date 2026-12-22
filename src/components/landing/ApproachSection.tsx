"use client";

import React, { useEffect, useRef, useState } from "react";
import { homeContent } from "@/content/fr";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { KeywordStepper } from "@/components/ui/KeywordStepper";
import { CountUp } from "@/components/ui/CountUp";

export function ApproachSection() {
  const { approach } = homeContent;
  const { canHeavyAnimate, isReduced, isMobile } = useMotionPreferences();
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  // Défilement doux optionnel sur ordinateur (>= 1024px) via GSAP importé dynamiquement
  useEffect(() => {
    if (!canHeavyAnimate || isReduced || isMobile) {
      return;
    }

    let reverted = false;
    let ctxRevert: (() => void) | undefined;

    const setupGsap = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (reverted || !pinContainerRef.current) return;

        gsap.registerPlugin(ScrollTrigger);

        const mm = gsap.matchMedia();
        mm.add(
          "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          () => {
            const st = ScrollTrigger.create({
              trigger: pinContainerRef.current,
              start: "top 75%",
              end: "bottom 25%",
              onUpdate: (self) => {
                const idx = Math.min(
                  approach.stages.length - 1,
                  Math.floor(self.progress * approach.stages.length)
                );
                setActiveStageIdx(idx);
              },
            });

            return () => st.kill();
          }
        );

        ctxRevert = () => mm.revert();
      } catch {
        // Garde l'interaction manuelle fluide
      }
    };

    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(() => void setupGsap(), {
        timeout: 900,
      });
    } else {
      idleId = window.setTimeout(() => void setupGsap(), 200);
    }

    return () => {
      reverted = true;
      ctxRevert?.();
      if (typeof winWithIdle.cancelIdleCallback === "function" && idleId) {
        winWithIdle.cancelIdleCallback(idleId);
      } else if (idleId) {
        window.clearTimeout(idleId);
      }
    };
  }, [canHeavyAnimate, isReduced, isMobile, approach.stages.length]);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "programme") {
        setActiveStageIdx(0);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  return (
    <section
      id="programme"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-16"
    >
      <div
        ref={pinContainerRef}
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5 md:space-y-7"
      >
        <MotionReveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {approach.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              {approach.title}
            </h2>
            <p className="mt-1 text-xs sm:text-base text-[#6B6577]">
              {approach.subtitle}
            </p>
          </div>

          <div className="inline-flex items-baseline gap-2 self-start rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] px-4 py-2">
            <CountUp
              value={approach.countValue}
              className="font-serif text-2xl sm:text-3xl font-semibold text-[#6F42B8]"
            />
            <span className="text-xs sm:text-sm font-medium text-[#2A1650]">
              {approach.countLabel}
            </span>
          </div>
        </MotionReveal>

        <KeywordStepper
          stages={approach.stages}
          activeIndex={activeStageIdx}
          onActiveIndexChange={setActiveStageIdx}
        />

        <MotionReveal
          variant="blurReveal"
          className="text-center"
        >
          <p className="cig-scroll-view-line font-serif text-sm sm:text-base font-medium text-[#2A1650]">
            {approach.closingLine}
          </p>
        </MotionReveal>
      </div>
    </section>
  );
}
