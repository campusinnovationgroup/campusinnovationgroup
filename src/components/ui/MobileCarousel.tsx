"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

interface MobileCarouselProps {
  children: React.ReactNode[];
  label: string;
  itemLabels?: string[];
  desktopGridClassName?: string;
  className?: string;
}

export function MobileCarousel({
  children,
  label,
  itemLabels,
  desktopGridClassName = "md:grid md:grid-cols-3 md:gap-6",
  className,
}: MobileCarouselProps) {
  const { compactMobile, isMobile, isHydrated, isReduced } =
    useMotionPreferences();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = children.length;
  const mobileScrollFocusable =
    compactMobile && (!isHydrated || isMobile) && count > 1;

  useEffect(() => {
    const el = trackRef.current;
    if (!el || count <= 1) return;

    let frame = 0;
    const onScroll = () => {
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
          setActiveIndex(next);
        }
      });
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [count]);

  const scrollToSlide = (targetIndex: number) => {
    const clamped = Math.max(0, Math.min(count - 1, targetIndex));
    setActiveIndex(clamped);
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - el.offsetLeft,
        behavior: isReduced ? "auto" : "smooth",
      });
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToSlide(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToSlide(activeIndex - 1);
    }
  };

  return (
    <div
      className={cn("relative", className)}
      role="region"
      aria-roledescription="carrousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={trackRef}
        tabIndex={mobileScrollFocusable ? 0 : undefined}
        className={cn(
          compactMobile
            ? "cig-carousel-track flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 rounded-[16px] focus-visible:outline-2 focus-visible:outline-[#6F42B8] focus-visible:outline-offset-2 md:pb-0 md:overflow-visible md:snap-none"
            : "grid gap-6",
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
                "w-[85%] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
            )}
          >
            {child}
          </div>
        ))}
      </div>

      {compactMobile && count > 1 && (
        <div className="mt-4 flex items-center justify-between gap-2 md:hidden">
          <div className="flex items-center gap-2" role="tablist" aria-label={`Pagination ${label}`}>
            {Array.from({ length: count }).map((_, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Afficher l'élément ${idx + 1}`}
                  onClick={() => scrollToSlide(idx)}
                  className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6F42B8]"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-2 rounded-full transition-all duration-300",
                      active
                        ? "w-6 bg-[#6F42B8]"
                        : "w-2 bg-[#D3C6EA]"
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Élément précédent"
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] transition-colors hover:bg-[#F6F4FA] disabled:opacity-40 cursor-pointer active:scale-[0.98]"
            >
              <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              disabled={activeIndex === count - 1}
              aria-label="Élément suivant"
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] transition-colors hover:bg-[#F6F4FA] disabled:opacity-40 cursor-pointer active:scale-[0.98]"
            >
              <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
