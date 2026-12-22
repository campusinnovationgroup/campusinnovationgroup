"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { ContentIcon } from "@/components/ui/ContentIcon";
import type { ContentIconKey } from "@/content/fr";
import { cn } from "@/lib/utils";

export interface StoryItem {
  id: string;
  short: string;
  detail: string;
  icon: ContentIconKey;
}

interface StoryTextProps {
  items: readonly StoryItem[];
  label: string;
}

/**
 * Histoire au défilement :
 * affiche une phrase à la fois (remplacement avec fondu + glissement 16 px)
 * selon la progression du défilement ou au clic sur les contrôles.
 * Tout le texte reste présent dans le HTML initial et lisible sans JS.
 */
export function StoryText({ items, label }: StoryTextProps) {
  const { isMobile, isReduced } = useMotionPreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const manualLockedRef = useRef(false);
  const unlockTimerRef = useRef(0);

  // Scrollytelling léger sur ordinateur (synchronisé sur la position dans le viewport)
  useEffect(() => {
    if (isMobile || isReduced || items.length <= 1) return;

    let rafId = 0;
    const updateOnScroll = () => {
      rafId = 0;
      if (manualLockedRef.current) return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < 0 || rect.top > vh) return;

      const progress = Math.max(
        0,
        Math.min(0.999, (vh * 0.65 - rect.top) / (vh * 0.55))
      );
      const nextIdx = Math.min(items.length - 1, Math.floor(progress * items.length));
      setActiveIdx((prev) => (prev !== nextIdx ? nextIdx : prev));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateOnScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isMobile, isReduced, items.length]);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  const selectIndex = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, next));
      manualLockedRef.current = true;
      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current);
      }
      unlockTimerRef.current = window.setTimeout(() => {
        manualLockedRef.current = false;
      }, 2500);
      setActiveIdx(clamped);

      const track = trackRef.current;
      if (track && isMobile) {
        const child = track.children[clamped] as HTMLElement | undefined;
        if (child) {
          track.scrollTo({
            left: child.offsetLeft - track.offsetLeft,
            behavior: isReduced ? "auto" : "smooth",
          });
        }
      }
    },
    [isMobile, isReduced, items.length]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isMobile) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const first = track.firstElementChild as HTMLElement | null;
        const stride = first ? first.offsetWidth + 12 : track.clientWidth;
        if (stride > 0) {
          const next = Math.max(
            0,
            Math.min(items.length - 1, Math.round(track.scrollLeft / stride))
          );
          setActiveIdx(next);
        }
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isMobile, items.length]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="histoire"
      aria-label={label}
      className="rounded-[18px] border border-[#E6DDF5] bg-white p-4 sm:p-6 shadow-[0_6px_24px_-12px_rgba(42,22,80,0.12)]"
    >
      {/* Mobile : carrousel scroll-snap accessible ; Ordinateur : cadre fixe à remplacement fluide */}
      <div
        ref={trackRef}
        tabIndex={0}
        className="cig-story-track flex gap-3 overflow-x-auto snap-x snap-mandatory md:overflow-visible md:grid md:grid-cols-1"
      >
        {items.map((item, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <article
              key={item.id}
              aria-hidden={!isMobile && !isCurrent ? true : undefined}
              className={cn(
                "cig-story-slide flex w-[88%] max-w-[340px] shrink-0 snap-start items-center gap-4 md:col-start-1 md:row-start-1 md:w-full md:max-w-none transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                isCurrent
                  ? "visible opacity-100 translate-y-0"
                  : "md:invisible md:pointer-events-none md:opacity-0 md:translate-y-4"
              )}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#F6F4FA] text-[#6F42B8]">
                <ContentIcon name={item.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  aria-live={isCurrent ? "polite" : undefined}
                  className="font-serif text-base sm:text-xl font-medium leading-snug text-[#2A1650]"
                >
                  {item.short}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Contrôles communs : points + boutons précédent/suivant (>= 44x44px) */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFEAF7] pt-3">
        <div
          className="flex items-center gap-2.5"
          role="tablist"
          aria-label={`Étapes : ${label}`}
        >
          {items.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Afficher constat ${idx + 1} sur ${items.length}`}
                onClick={() => selectIndex(idx)}
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6F42B8]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-2 rounded-full transition-all duration-300",
                    active ? "w-6 bg-[#6F42B8]" : "w-2 bg-[#D3C6EA]"
                  )}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={activeIdx === 0}
            aria-label="Constat précédent"
            onClick={() => selectIndex(activeIdx - 1)}
            className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] hover:bg-[#F6F4FA] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={activeIdx === items.length - 1}
            aria-label="Constat suivant"
            onClick={() => selectIndex(activeIdx + 1)}
            className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] hover:bg-[#F6F4FA] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
