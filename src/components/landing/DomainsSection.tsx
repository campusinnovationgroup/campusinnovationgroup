"use client";

import React, { useEffect, useRef, useState } from "react";
import { homeContent } from "@/content/fr";
import { AutoRotator } from "@/components/ui/AutoRotator";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { cn } from "@/lib/utils";

function DomainSnapSlider({
  activeIndex,
  onIndexChange,
}: {
  activeIndex: number;
  onIndexChange: (index: number) => void;
}) {
  const { domains } = homeContent;
  const trackRef = useRef<HTMLDivElement>(null);
  const programmaticScrollRef = useRef(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[activeIndex] as HTMLElement | undefined;
    if (!child) return;
    const targetLeft = child.offsetLeft - el.offsetLeft;
    if (Math.abs(el.scrollLeft - targetLeft) < 4) return;
    programmaticScrollRef.current = true;
    el.scrollTo({ left: targetLeft, behavior: "auto" });
    const t = window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 60);
    return () => window.clearTimeout(t);
  }, [activeIndex]);

  const handleScroll = () => {
    if (programmaticScrollRef.current) return;
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.max(
      0,
      Math.min(
        domains.items.length - 1,
        Math.round(el.scrollLeft / el.clientWidth)
      )
    );
    if (idx !== activeIndex) {
      onIndexChange(idx);
    }
  };

  return (
    <div
      ref={trackRef}
      tabIndex={0}
      aria-label="Domaines éligibles (défilement horizontal)"
      onScroll={handleScroll}
      className="cig-rotator-stage no-scrollbar mx-auto flex h-[176px] sm:h-[188px] max-w-2xl items-center overflow-x-auto snap-x snap-mandatory rounded-[16px] border border-[#E5DFF0] bg-[#FBF9FE] focus-visible:outline-2 focus-visible:outline-[#6F42B8]"
    >
      {domains.items.map((domain, idx) => {
        const isActive = idx === activeIndex;
        return (
          <article
            key={domain.id}
            aria-hidden={!isActive}
            inert={!isActive}
            className="cig-rotator-slide w-full shrink-0 snap-center px-4 sm:px-6"
          >
            <div className="flex items-center gap-3.5 rounded-[14px] border border-[#6F42B8]/35 bg-white p-4 shadow-sm">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E6DDF5] bg-[#F6F4FA] text-[#6F42B8]">
                <ContentIcon name={domain.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[#6F42B8]">
                  {domain.short}
                </h3>
                <p
                  className={cn(
                    "cig-rotator-desc mt-1 text-xs sm:text-sm text-[#4F485F] leading-snug",
                    !isActive && "hidden"
                  )}
                >
                  {domain.detail}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function DomainsSection() {
  const { domains } = homeContent;
  const [activeIndex, setActiveIndex] = useState(0);
  const count = domains.items.length;

  return (
    <section
      id="domaines"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-12"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {domains.eyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-[clamp(1.3rem,2.2vw+0.7rem,1.9rem)] font-semibold text-[#2A1650]">
              {domains.title}
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#6F42B8]">
            {domains.subtitle}
          </p>
        </div>

        <AutoRotator
          count={count}
          intervalMs={4000}
          label="Domaines éligibles"
          itemLabels={domains.items.map((d) => d.short)}
          activeIndex={activeIndex}
          onIndexChange={setActiveIndex}
          progressStyle="bar"
          showDots
          compactControls
        >
          {({ activeIndex: currentIdx, isManualOnly }) =>
            isManualOnly ? (
              <DomainSnapSlider
                activeIndex={currentIdx}
                onIndexChange={setActiveIndex}
              />
            ) : (
              <div className="cig-rotator-stage relative mx-auto h-[176px] sm:h-[188px] max-w-2xl overflow-hidden rounded-[16px] border border-[#E5DFF0] bg-[#FBF9FE] px-3 sm:px-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-1/2 h-20 -translate-y-1/2 rounded-full bg-[#8257C5]/10 blur-xl"
                />

                {domains.items.map((domain, idx) => {
                  const rawDiff = (idx - currentIdx + count) % count;
                  const offset = rawDiff > count / 2 ? rawDiff - count : rawDiff;
                  const isActive = offset === 0;
                  const isNeighbor = Math.abs(offset) === 1;

                  const translateY = isActive
                    ? "0px"
                    : offset === -1
                      ? "-58px"
                      : offset === 1
                        ? "58px"
                        : offset < 0
                          ? "-116px"
                          : "116px";

                  return (
                    <article
                      key={domain.id}
                      aria-hidden={!isActive}
                      inert={!isActive}
                      style={{
                        transform: `translateY(calc(-50% + ${translateY})) scale(${isActive ? 1 : isNeighbor ? 0.84 : 0.72})`,
                        opacity: isActive ? 1 : isNeighbor ? 0.42 : 0,
                        zIndex: isActive ? 2 : isNeighbor ? 1 : 0,
                      }}
                      className={cn(
                        "cig-rotator-slide absolute inset-x-3 sm:inset-x-6 top-1/2 rounded-[14px] px-3.5 py-2.5 transition-[transform,opacity] duration-300 ease-out",
                        isActive
                          ? "border border-[#6F42B8]/35 bg-white shadow-sm"
                          : "pointer-events-none border border-transparent bg-transparent"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors",
                            isActive
                              ? "border-[#E6DDF5] bg-[#F6F4FA] text-[#6F42B8]"
                              : "border-transparent bg-white/70 text-[#8257C5]"
                          )}
                        >
                          <ContentIcon name={domain.icon} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={cn(
                              "font-serif font-semibold leading-tight truncate",
                              isActive
                                ? "text-base sm:text-lg text-[#6F42B8]"
                                : "text-sm text-[#2A1650]"
                            )}
                          >
                            {domain.short}
                          </h3>
                          <p
                            className={cn(
                              "cig-rotator-desc mt-0.5 text-xs sm:text-sm text-[#4F485F] leading-snug line-clamp-2",
                              !isActive && "hidden"
                            )}
                          >
                            {domain.detail}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          }
        </AutoRotator>
      </div>
    </section>
  );
}
