"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

interface MobileCarouselProps {
  children: React.ReactNode[];
  label: string;
  itemLabels?: string[];
  desktopGridClassName?: string;
  activeIndex?: number;
  onIndexChange?: (idx: number) => void;
  autoAdvanceMs?: number;
  className?: string;
}

/**
 * Carrousel mobile à accrochage natif (scroll-snap, 1 carte visible par écran) :
 * - Défilement optionnel automatique uniquement sur mobile si le mode réduit est inactif
 * - Mise en pause automatique dès qu'une interaction survient (toucher, focus, survol, défilement, onglet masqué)
 * - Grille complète sur ordinateur (>= 768 px)
 */
export function MobileCarousel({
  children,
  label,
  itemLabels,
  desktopGridClassName = "md:grid md:grid-cols-3 md:gap-5",
  activeIndex: controlledIndex,
  onIndexChange,
  autoAdvanceMs = 0,
  className,
}: MobileCarouselProps) {
  const { compactMobile, isMobile, isHydrated, isReduced } =
    useMotionPreferences();
  const trackRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [internalIndex, setInternalIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);

  const count = children.length;
  const activeIndex =
    typeof controlledIndex === "number" ? controlledIndex : internalIndex;

  const mobileScrollFocusable =
    compactMobile && (!isHydrated || isMobile) && count > 1;

  const interactedUntilRef = useRef(0);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const touchHoldRef = useRef(false);
  const inViewRef = useRef(false);
  const indexRef = useRef(activeIndex);

  useEffect(() => {
    indexRef.current = activeIndex;
  }, [activeIndex]);

  const scrollToSlide = useCallback(
    (targetIndex: number, manual: boolean) => {
      const clamped = ((targetIndex % count) + count) % count;
      setInternalIndex(clamped);
      onIndexChange?.(clamped);
      if (manual) {
        interactedUntilRef.current = performance.now() + 12_000;
      }
      const el = trackRef.current;
      if (!el) return;
      const child = el.children[clamped] as HTMLElement | undefined;
      if (child) {
        el.scrollTo({
          left: child.offsetLeft - el.offsetLeft,
          behavior: isReduced ? "auto" : "smooth",
        });
      }
    },
    [count, isReduced, onIndexChange]
  );

  // Synchronise lorsque l'index contrôlé change (ex. lien d'ancre #fellows / #partenaires)
  useEffect(() => {
    if (typeof controlledIndex !== "number") return;
    const el = trackRef.current;
    if (!el || !isMobile) return;
    const child = el.children[controlledIndex] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - el.offsetLeft,
        behavior: isReduced ? "auto" : "smooth",
      });
    }
  }, [controlledIndex, isMobile, isReduced]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || count <= 1) return;

    let frame = 0;
    const onScroll = () => {
      interactedUntilRef.current = performance.now() + 12_000;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const firstChild = el.firstElementChild as HTMLElement | null;
        const stride = firstChild ? firstChild.offsetWidth + 16 : el.clientWidth;
        if (stride > 0) {
          const next = Math.max(
            0,
            Math.min(count - 1, Math.round(el.scrollLeft / stride))
          );
          if (next !== indexRef.current) {
            indexRef.current = next;
            setInternalIndex(next);
            onIndexChange?.(next);
          }
        }
      });
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [count, onIndexChange]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          inViewRef.current = e.isIntersecting;
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (
      !autoAdvanceMs ||
      !isHydrated ||
      !isMobile ||
      isReduced ||
      userPaused ||
      count <= 1
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const now = performance.now();
      if (
        !inViewRef.current ||
        document.visibilityState !== "visible" ||
        hoveredRef.current ||
        focusedRef.current ||
        touchHoldRef.current ||
        now < interactedUntilRef.current
      ) {
        return;
      }
      scrollToSlide(indexRef.current + 1, false);
    }, autoAdvanceMs);

    return () => window.clearInterval(timer);
  }, [autoAdvanceMs, isHydrated, isMobile, isReduced, userPaused, count, scrollToSlide]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToSlide(activeIndex + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToSlide(activeIndex - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollToSlide(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollToSlide(count - 1, true);
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      role="region"
      aria-roledescription="carrousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hoveredRef.current = true;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") hoveredRef.current = false;
      }}
      onFocusCapture={() => {
        focusedRef.current = true;
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusedRef.current = false;
        }
      }}
      onTouchStart={() => {
        touchHoldRef.current = true;
        interactedUntilRef.current = performance.now() + 12_000;
      }}
      onTouchEnd={() => {
        touchHoldRef.current = false;
        interactedUntilRef.current = performance.now() + 12_000;
      }}
      onTouchCancel={() => {
        touchHoldRef.current = false;
      }}
    >
      <div
        ref={trackRef}
        tabIndex={mobileScrollFocusable ? 0 : undefined}
        className={cn(
          compactMobile
            ? "cig-carousel-track flex gap-4 overflow-x-auto snap-x snap-mandatory pb-1 rounded-[16px] focus-visible:outline-2 focus-visible:outline-[#6F42B8] focus-visible:outline-offset-2 md:pb-0 md:overflow-visible md:snap-none"
            : "grid gap-5",
          desktopGridClassName
        )}
      >
        {children.map((child, idx) => (
          <div
            key={idx}
            role="group"
            aria-roledescription="diapositive"
            aria-label={
              itemLabels?.[idx] || `Élément ${idx + 1} sur ${count}`
            }
            className={cn(
              "min-w-0",
              compactMobile &&
                "w-full shrink-0 snap-center md:w-auto md:shrink"
            )}
          >
            {child}
          </div>
        ))}
      </div>

      {compactMobile && count > 1 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 md:hidden">
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label={`Pagination : ${label}`}
          >
            {Array.from({ length: count }).map((_, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-current={active ? "true" : undefined}
                  aria-label={
                    itemLabels?.[idx]
                      ? `Afficher : ${itemLabels[idx]}`
                      : `Élément ${idx + 1}`
                  }
                  onClick={() => scrollToSlide(idx, true)}
                  className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6F42B8]"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-2 rounded-full transition-all duration-200",
                      active ? "w-5 bg-[#6F42B8]" : "w-2 bg-[#D3C6EA]"
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1, true)}
              disabled={activeIndex === 0}
              aria-label="Carte précédente"
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] transition-colors hover:bg-[#F6F4FA] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1, true)}
              disabled={activeIndex === count - 1}
              aria-label="Carte suivante"
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] transition-colors hover:bg-[#F6F4FA] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {autoAdvanceMs > 0 && !isReduced && (
              <button
                type="button"
                aria-pressed={userPaused}
                aria-label={
                  userPaused
                    ? `Reprendre le carrousel (${label})`
                    : `Mettre en pause le carrousel (${label})`
                }
                onClick={() => setUserPaused((p) => !p)}
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] transition-colors hover:bg-[#F6F4FA] cursor-pointer"
              >
                {userPaused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
