"use client";

import React, { useEffect, useState } from "react";
import { m } from "framer-motion";
import { motionConfig } from "@/config/motion";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_EASE } from "@/lib/motion";

const CONFETTI_PIECES = Array.from(
  { length: Math.min(36, motionConfig.performance.maxConfettiParticles) },
  (_, idx) => {
    const leftPct = 8 + ((idx * 19) % 84);
    const delayMs = (idx % 6) * 45;
    const tx = (idx % 2 === 0 ? 1 : -1) * (12 + ((idx * 7) % 36));
    const rot = (idx % 2 === 0 ? 1 : -1) * (140 + ((idx * 31) % 180));
    const color =
      idx % 3 === 0 ? "#B8862D" : idx % 3 === 1 ? "#6F42B8" : "#8257C5";
    const isCircle = idx % 4 === 0;
    return { idx, leftPct, delayMs, tx, rot, color, isCircle };
  }
);

export function ConfirmationCelebration() {
  const { effectiveMode, isReduced, isHydrated } = useMotionPreferences();
  const [confettiDismissed, setConfettiDismissed] = useState(false);

  const showConfetti =
    isHydrated && effectiveMode === "full" && !isReduced && !confettiDismissed;

  useEffect(() => {
    if (!showConfetti) return;
    const timer = window.setTimeout(() => setConfettiDismissed(true), 1450);
    return () => window.clearTimeout(timer);
  }, [showConfetti]);

  return (
    <div className="relative">
      {showConfetti && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-72 overflow-hidden"
        >
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.idx}
              className="cig-confetti-piece absolute top-0 block"
              style={
                {
                  left: `${piece.leftPct}%`,
                  width: piece.isCircle ? "7px" : "8px",
                  height: piece.isCircle ? "7px" : "12px",
                  borderRadius: piece.isCircle ? "9999px" : "2px",
                  backgroundColor: piece.color,
                  animationDelay: `${piece.delayMs}ms`,
                  "--tx": `${piece.tx}px`,
                  "--rot": `${piece.rot}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#065F46]">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
          <m.circle
            cx="12"
            cy="12"
            r="9.5"
            stroke="#065F46"
            strokeWidth="1.8"
            initial={isReduced ? false : { pathLength: 0.2, opacity: 0.5 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: isReduced ? 0.14 : 0.45, ease: MOTION_EASE.enter }}
          />
          <m.path
            d="M8.5 12.2l2.3 2.4 4.8-4.9"
            stroke="#065F46"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={isReduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: isReduced ? 0.14 : 0.35,
              delay: isReduced ? 0 : 0.22,
              ease: MOTION_EASE.enter,
            }}
          />
        </svg>
      </div>
    </div>
  );
}
