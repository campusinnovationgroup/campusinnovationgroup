"use client";

import React from "react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: readonly string[];
  label: string;
  reverse?: boolean;
  className?: string;
}

/**
 * Bandeau défilant léger purement CSS (transform: translate3d),
 * bidirectionnel (normal ou inversé), ralenti au survol,
 * mis en pause au focus / hors écran, et figé en mode réduit ou sans JS.
 */
export function Marquee({ items, label, reverse = false, className }: MarqueeProps) {
  const { effectiveMode, isReduced } = useMotionPreferences();
  const animate = effectiveMode === "full" && !isReduced;

  return (
    <ViewportPause className={cn("relative overflow-hidden py-1", className)}>
      {(paused) => (
        <div
          aria-label={label}
          className="group flex w-full overflow-hidden rounded-[12px] border border-[#EFEAF7] bg-[#FBF9FE] px-3 py-2"
        >
          <ul
            className={cn(
              "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-medium text-[#2A1650]",
              animate && !paused && (reverse ? "cig-marquee-drift-reverse" : "cig-marquee-drift")
            )}
          >
            {items.map((item) => (
              <li key={item} className="inline-flex items-center gap-2 shrink-0">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#B8862D]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ViewportPause>
  );
}
