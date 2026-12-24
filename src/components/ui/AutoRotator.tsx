"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export interface RotatorRenderState {
  activeIndex: number;
  prevIndex: number;
  direction: 1 | -1;
  isManualOnly: boolean;
  isHydrated: boolean;
}

interface AutoRotatorProps {
  count: number;
  intervalMs?: number;
  label: string;
  itemLabels: readonly string[];
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  variant?: "light" | "dark";
  progressStyle?: "bar" | "ring";
  showDots?: boolean;
  compactControls?: boolean;
  children: (state: RotatorRenderState) => React.ReactNode;
  className?: string;
}

/**
 * Rotateur compact et accessible (WCAG 2.2.2) :
 * - En mode normal : rotation automatique avec Pause/Lecture, progression et pause au survol/focus/maintien
 * - En mode animations réduites : EXACTEMENT la même hauteur compacte, sans rotation automatique,
 *   piloté manuellement (Précédent / Suivant 44x44, points 44x44, glissement/clavier)
 * - Sans JavaScript : les règles CSS @media (scripting: none) déplient la totalité du contenu
 */
export function AutoRotator({
  count,
  intervalMs = 4000,
  label,
  itemLabels,
  activeIndex: controlledIndex,
  onIndexChange,
  variant = "light",
  progressStyle = "bar",
  showDots = true,
  compactControls = false,
  children,
  className,
}: AutoRotatorProps) {
  const { effectiveMode, isReduced, isHydrated } = useMotionPreferences();
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const progressRingRef = useRef<SVGCircleElement>(null);

  const [internalIndex, setInternalIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [userPaused, setUserPaused] = useState(false);
  const [manualNavigated, setManualNavigated] = useState(false);

  const activeIndex =
    typeof controlledIndex === "number" ? controlledIndex : internalIndex;
  const isManualOnly = isReduced || effectiveMode !== "full";

  const elapsedRef = useRef(0);
  const inViewRef = useRef(false);
  const tabVisibleRef = useRef(true);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const touchHoldRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const indexRef = useRef(activeIndex);

  useEffect(() => {
    const previous = indexRef.current;
    if (previous === activeIndex) return;
    indexRef.current = activeIndex;
    elapsedRef.current = 0;
    cooldownUntilRef.current = performance.now() + 12_000;
    const raf = window.requestAnimationFrame(() => {
      setPrevIndex(previous);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeIndex]);

  const commitIndex = useCallback(
    (next: number, nextDir: 1 | -1, manual: boolean) => {
      const wrapped = ((next % count) + count) % count;
      setPrevIndex(indexRef.current);
      setDirection(nextDir);
      indexRef.current = wrapped;
      setInternalIndex(wrapped);
      onIndexChange?.(wrapped);
      elapsedRef.current = 0;

      if (manual) {
        setManualNavigated(true);
        cooldownUntilRef.current = performance.now() + 12_000;
      }
    },
    [count, onIndexChange]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewRef.current = entry.isIntersecting;
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const syncVis = () => {
      tabVisibleRef.current = document.visibilityState === "visible";
    };
    syncVis();
    document.addEventListener("visibilitychange", syncVis);
    return () => document.removeEventListener("visibilitychange", syncVis);
  }, []);

  useEffect(() => {
    if (!isHydrated || isManualOnly || userPaused || count <= 1) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const circumference = 2 * Math.PI * 10;

    const step = (now: number) => {
      const dt = Math.min(120, Math.max(0, now - lastTs));
      lastTs = now;

      const blocked =
        !inViewRef.current ||
        !tabVisibleRef.current ||
        hoveredRef.current ||
        focusedRef.current ||
        touchHoldRef.current ||
        now < cooldownUntilRef.current;

      if (!blocked) {
        elapsedRef.current += dt;
        const ratio = Math.min(1, elapsedRef.current / intervalMs);

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (progressRingRef.current) {
          progressRingRef.current.style.strokeDashoffset = String(
            (circumference * (1 - ratio)).toFixed(2)
          );
        }

        if (elapsedRef.current >= intervalMs) {
          const next = (indexRef.current + 1) % count;
          elapsedRef.current = 0;
          setPrevIndex(indexRef.current);
          setDirection(1);
          indexRef.current = next;
          setInternalIndex(next);
          setManualNavigated(false);
          onIndexChange?.(next);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isHydrated, isManualOnly, userPaused, count, intervalMs, onIndexChange]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      commitIndex(activeIndex + 1, 1, true);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      commitIndex(activeIndex - 1, -1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      commitIndex(0, -1, true);
    } else if (event.key === "End") {
      event.preventDefault();
      commitIndex(count - 1, 1, true);
    }
  };

  const isDark = variant === "dark";

  return (
    <div
      ref={rootRef}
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
      onTouchStart={(e) => {
        touchHoldRef.current = true;
        const t = e.touches[0];
        if (t) swipeStartRef.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        touchHoldRef.current = false;
        const start = swipeStartRef.current;
        const t = e.changedTouches[0];
        swipeStartRef.current = null;
        if (!start || !t) {
          cooldownUntilRef.current = performance.now() + 12_000;
          return;
        }
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
          commitIndex(
            dx < 0 ? activeIndex + 1 : activeIndex - 1,
            dx < 0 ? 1 : -1,
            true
          );
        } else {
          cooldownUntilRef.current = performance.now() + 12_000;
        }
      }}
      onTouchCancel={() => {
        touchHoldRef.current = false;
        swipeStartRef.current = null;
      }}
      className={cn("cig-rotator-live relative min-w-0", className)}
    >
      <div aria-live={manualNavigated || isManualOnly ? "polite" : "off"}>
        {children({
          activeIndex,
          prevIndex,
          direction,
          isManualOnly,
          isHydrated,
        })}
      </div>

      <div
        className={cn(
          "cig-rotator-controls",
          compactControls ? "mt-2 space-y-2" : "mt-2.5 space-y-2"
        )}
      >
        {!isManualOnly && progressStyle === "bar" && (
          <div
            aria-hidden="true"
            className={cn(
              "h-[3px] w-full overflow-hidden rounded-full",
              isDark ? "bg-white/15" : "bg-[#8257C5]/25"
            )}
          >
            <span
              ref={progressBarRef}
              className={cn(
                "block h-full w-full origin-left",
                isDark ? "bg-[#E5C178]" : "bg-[#6F42B8]"
              )}
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        )}

        <div
          className={cn(
            "flex flex-wrap items-center gap-2",
            showDots ? "justify-between" : "justify-end"
          )}
        >
          {showDots && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label={`Navigation : ${label}`}
            >
              {Array.from({ length: count }).map((_, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    id={`${baseId}-dot-${idx}`}
                    type="button"
                    aria-current={active ? "true" : undefined}
                    aria-label={
                      itemLabels[idx]
                        ? `Afficher : ${itemLabels[idx]}`
                        : `Élément ${idx + 1} sur ${count}`
                    }
                    onClick={() =>
                      commitIndex(idx, idx >= activeIndex ? 1 : -1, true)
                    }
                    className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6F42B8]"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "block h-2 rounded-full transition-all duration-150",
                        active
                          ? isDark
                            ? "w-5 bg-[#E5C178]"
                            : "w-5 bg-[#6F42B8]"
                          : isDark
                            ? "w-2 bg-[#8257C5]/45"
                            : "w-2 bg-[#8257C5]/30"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => commitIndex(activeIndex - 1, -1, true)}
              aria-label={`Élément précédent (${label})`}
              className={cn(
                "inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-colors cursor-pointer",
                isDark
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#E5DFF0] bg-white text-[#2A1650] hover:bg-[#F6F4FA]"
              )}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span
              className={cn(
                "text-xs font-medium tabular-nums px-1",
                isDark ? "text-white/80" : "text-[#4F485F]"
              )}
            >
              {activeIndex + 1} / {count}
            </span>

            <button
              type="button"
              onClick={() => commitIndex(activeIndex + 1, 1, true)}
              aria-label={`Élément suivant (${label})`}
              className={cn(
                "inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-colors cursor-pointer",
                isDark
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#E5DFF0] bg-white text-[#2A1650] hover:bg-[#F6F4FA]"
              )}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {!isManualOnly && (
              <button
                type="button"
                aria-pressed={userPaused}
                aria-label={
                  userPaused
                    ? `Reprendre la rotation (${label})`
                    : `Mettre en pause la rotation (${label})`
                }
                onClick={() => setUserPaused((p) => !p)}
                className={cn(
                  "relative inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-colors cursor-pointer",
                  isDark
                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                    : "border-[#E5DFF0] bg-white text-[#2A1650] hover:bg-[#F6F4FA]"
                )}
              >
                {progressStyle === "ring" && (
                  <svg
                    viewBox="0 0 26 26"
                    className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="13"
                      cy="13"
                      r="10"
                      fill="none"
                      stroke="rgba(130, 87, 197, 0.25)"
                      strokeWidth="2"
                    />
                    <circle
                      ref={progressRingRef}
                      cx="13"
                      cy="13"
                      r="10"
                      fill="none"
                      stroke={isDark ? "#E5C178" : "#6F42B8"}
                      strokeWidth="2"
                      strokeDasharray={2 * Math.PI * 10}
                      strokeDashoffset={2 * Math.PI * 10}
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {userPaused ? (
                  <Play className="relative h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="relative h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
