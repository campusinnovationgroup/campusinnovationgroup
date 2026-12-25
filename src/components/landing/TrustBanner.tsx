"use client";

import React, { useEffect, useRef } from "react";
import { ShieldCheck, Users } from "lucide-react";
import { homeContent } from "@/content/fr";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

const MARQUEE_SPEED_PX_PER_SEC = 68;

export function TrustBanner() {
  const { trust } = homeContent;
  const { userReduced, isHydrated } = useMotionPreferences();

  const trackRef = useRef<HTMLDivElement>(null);
  const firstSegmentRef = useRef<HTMLParagraphElement>(null);
  const secondSegmentRef = useRef<HTMLParagraphElement>(null);
  const offsetRef = useRef(0);
  const periodRef = useRef(0);

  const referentsFull = `${trust.referentsLine} · Phase pilote ENEAM (Université d'Abomey-Calavi)`;
  const combinedAriaLabel = `${trust.summary} · ${referentsFull}`;

  useEffect(() => {
    if (!isHydrated) return;

    const trackEl = trackRef.current;
    const firstEl = firstSegmentRef.current;
    const secondEl = secondSegmentRef.current;
    if (!trackEl || !firstEl || !secondEl) return;

    if (userReduced) {
      offsetRef.current = 0;
      trackEl.style.transform = "";
      trackEl.style.willChange = "auto";
      return;
    }

    const measurePeriod = (): number => {
      const delta =
        secondEl.getBoundingClientRect().left -
        firstEl.getBoundingClientRect().left;
      if (delta > 0) {
        periodRef.current = delta;
        return delta;
      }
      const fallback = firstEl.offsetWidth;
      if (fallback > 0) {
        periodRef.current = fallback;
      }
      return fallback;
    };

    const syncPeriod = () => {
      const p = measurePeriod();
      if (p > 0) {
        offsetRef.current = offsetRef.current % p;
      }
    };

    syncPeriod();
    trackEl.style.willChange = "transform";

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(syncPeriod);
      resizeObserver.observe(firstEl);
    }
    window.addEventListener("resize", syncPeriod, { passive: true });
    document.fonts?.ready.then(syncPeriod).catch(() => {});

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      // Plafonne dt à 64 ms (si l'onglet reprend après une mise en veille) pour éviter tout saut
      const dtMs = Math.min(64, Math.max(0, now - lastTs));
      lastTs = now;

      let period = periodRef.current;
      if (period <= 0) {
        period = measurePeriod();
      }

      if (period > 0) {
        offsetRef.current =
          (offsetRef.current + (MARQUEE_SPEED_PX_PER_SEC * dtMs) / 1000) %
          period;
        trackEl.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncPeriod);
      resizeObserver?.disconnect();
      trackEl.style.willChange = "auto";
    };
  }, [isHydrated, userReduced]);

  const renderSegment = (index: number) => {
    const isClone = index > 0;
    return (
      <p
        key={`seg-${index}`}
        ref={
          index === 0
            ? firstSegmentRef
            : index === 1
              ? secondSegmentRef
              : undefined
        }
        aria-hidden={isClone ? "true" : undefined}
        className={
          isClone
            ? "cig-marquee-item cig-marquee-clone text-[13px] sm:text-sm font-medium text-[#2A1650]"
            : "cig-marquee-item text-[13px] sm:text-sm font-medium text-[#2A1650]"
        }
      >
        <ShieldCheck
          className="inline-block h-4 w-4 shrink-0 align-[-3px] text-[#78520E] mr-1"
          aria-hidden="true"
        />
        <span>{trust.summary}</span>
        <span className="text-[#B8862D] mx-1.5" aria-hidden="true">
          ·
        </span>
        <Users
          className="inline-block h-3.5 w-3.5 shrink-0 align-[-2px] text-[#78520E] mr-1"
          aria-hidden="true"
        />
        <span className="text-[#78520E]">{referentsFull}</span>
      </p>
    );
  };

  return (
    <div
      id="referents"
      className="relative overflow-x-clip border-y border-[#E9E2F5] bg-white"
    >
      <div
        className="cig-marquee-viewport py-2.5 sm:py-3"
        aria-label={combinedAriaLabel}
      >
        <div ref={trackRef} className="cig-marquee-track">
          {renderSegment(0)}
          {renderSegment(1)}
          {renderSegment(2)}
          {renderSegment(3)}
        </div>
      </div>
    </div>
  );
}
