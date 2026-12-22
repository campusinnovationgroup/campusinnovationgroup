"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { Button } from "@/components/ui/button";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function FinalCtaSection() {
  const { finalCta } = homeContent;
  const { effectiveMode, isReduced } = useMotionPreferences();
  const [slotIndex, setSlotIndex] = useState(0);
  const animateSlot = effectiveMode === "full" && !isReduced;

  return (
    <section className="bg-white py-5 md:py-12">
      <ViewportPause className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        {(paused) => (
          <>
            <div className="space-y-1">
              <SlotTicker
                prefix={finalCta.slotPrefix}
                words={finalCta.slotWords}
                activeIndex={slotIndex}
                onAdvance={() =>
                  setSlotIndex((i) => (i + 1) % finalCta.slotWords.length)
                }
                running={animateSlot && !paused}
              />
              <h2 className="font-serif text-[clamp(1.375rem,2vw+0.7rem,1.85rem)] font-semibold text-[#2A1650]">
                {finalCta.title}
              </h2>
            </div>
            <Button asChild size="lg" className="w-full sm:w-auto shrink-0">
              <Link href="/postuler">
                <span>{finalCta.button}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </Button>
          </>
        )}
      </ViewportPause>
    </section>
  );
}

interface SlotTickerProps {
  prefix: string;
  words: readonly string[];
  activeIndex: number;
  running: boolean;
  onAdvance: () => void;
}

function SlotTicker({
  prefix,
  words,
  activeIndex,
  running,
  onAdvance,
}: SlotTickerProps) {
  useEffect(() => {
    if (!running || words.length <= 1) return;
    const id = window.setInterval(onAdvance, 2600);
    return () => window.clearInterval(id);
  }, [running, words.length, onAdvance]);

  const currentIdx = running ? activeIndex : 0;

  return (
    <p className="text-xs sm:text-sm font-medium text-[#6B6577]">
      <span>{prefix} </span>
      <span className="inline-grid h-[1.35em] overflow-hidden align-bottom font-semibold text-[#6F42B8]">
        {words.map((word, idx) => {
          const isActive = idx === currentIdx;
          return (
            <span
              key={word}
              aria-hidden={!isActive}
              className={cn(
                "cig-slot-word col-start-1 row-start-1 transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
                isActive
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-full pointer-events-none"
              )}
            >
              {word}
            </span>
          );
        })}
      </span>
    </p>
  );
}
