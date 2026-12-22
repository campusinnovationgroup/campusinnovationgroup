"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

interface CountUpProps {
  value: number;
  suffix?: string;
  className?: string;
}

/**
 * Compteur animé sans décalage :
 * affiche la valeur finale en SSR et sans JS, puis anime brièvement de 0 à N à l'entrée.
 */
export function CountUp({ value, suffix = "", className }: CountUpProps) {
  const { effectiveMode, isReduced, isHydrated } = useMotionPreferences();
  const [display, setDisplay] = useState(value);
  const elRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || !isHydrated || isReduced || effectiveMode !== "full") {
      return;
    }

    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const steps = Math.min(value, 6);
            setDisplay(0);
            for (let i = 1; i <= steps; i++) {
              const targetVal = Math.round((i / steps) * value);
              timers.push(
                window.setTimeout(() => setDisplay(targetVal), i * 85)
              );
            }
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [value, isHydrated, isReduced, effectiveMode]);

  const shown = isReduced || effectiveMode !== "full" ? value : display;

  return (
    <span ref={elRef} className={cn("inline-block tabular-nums", className)}>
      {shown}
      {suffix}
    </span>
  );
}
