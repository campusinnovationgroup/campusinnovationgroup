"use client";

import React, { useEffect, useState } from "react";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { AutoRotator } from "@/components/ui/AutoRotator";
import { Marquee } from "@/components/ui/Marquee";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { cn } from "@/lib/utils";

export function DomainsSection() {
  const { domains } = homeContent;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "domaines") {
        setActiveIndex(0);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  return (
    <section
      id="domaines"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
        <MotionReveal className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {domains.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              {domains.title}
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#6F42B8]">
            {domains.subtitle}
          </p>
        </MotionReveal>

        <div className="grid gap-5 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Style 2 : « Roue verticale » (wheel ticker) compacte */}
          <div className="min-w-0 lg:col-span-5">
            <AutoRotator
              count={domains.items.length}
              intervalMs={4000}
              activeIndex={activeIndex}
              onIndexChange={setActiveIndex}
              progressStyle="bar"
              compactControls
              label="Roue des domaines acceptés"
              itemLabels={domains.items.map((item) => item.short)}
            >
              {({ isStatic, isHydrated }) => {
                if (isStatic) {
                  return (
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {domains.items.map((domain) => (
                        <li
                          key={domain.id}
                          className="flex items-start gap-2.5 rounded-[12px] border border-[#E5DFF0] bg-[#FBF9FE] p-3"
                        >
                          <ContentIcon
                            name={domain.icon}
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#6F42B8]"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#2A1650]">
                              {domain.short}
                            </p>
                            <p className="text-xs text-[#6B6577]">
                              {domain.detail}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  );
                }

                const total = domains.items.length;

                return (
                  <div
                    data-rotator-stage="domains"
                    className="cig-rotator-stage relative h-[138px] sm:h-[170px] overflow-hidden rounded-[18px] border border-[#E5DFF0] bg-[#FBF9FE]"
                  >
                    {/* Halo violet central + grain fin CSS */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(130,87,197,0.16)_0%,rgba(111,66,184,0.03)_52%,transparent_75%)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.045] bg-[radial-gradient(#2A1650_0.6px,transparent_0.6px)] [background-size:9px_9px]"
                    />

                    {domains.items.map((domain, idx) => {
                      let delta = idx - activeIndex;
                      if (delta > total / 2) delta -= total;
                      if (delta < -total / 2) delta += total;

                      const isActive = delta === 0;
                      const isNeighbor = Math.abs(delta) === 1;
                      const yOffset = delta * 46;

                      return (
                        <div
                          key={domain.id}
                          aria-hidden={!isActive}
                          inert={isHydrated && !isActive ? true : undefined}
                          style={{
                            transform: `translate3d(0, calc(-50% + ${yOffset}px), 0) scale(${isActive ? 1 : 0.8})`,
                          }}
                          className={cn(
                            "cig-rotator-slide absolute inset-x-3 top-1/2 flex items-center justify-center text-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                            isActive
                              ? "z-10 opacity-100"
                              : isNeighbor
                                ? "z-0 opacity-40 pointer-events-none"
                                : "z-0 opacity-0 invisible pointer-events-none"
                          )}
                        >
                          <div className="flex flex-col items-center">
                            <div className="inline-flex items-center gap-2">
                              <ContentIcon
                                name={domain.icon}
                                className={cn(
                                  "shrink-0 transition-transform duration-300",
                                  isActive
                                    ? "h-5 w-5 text-[#6F42B8] scale-110"
                                    : "h-4 w-4 text-[#8257C5]"
                                )}
                              />
                              <span
                                className={cn(
                                  "font-serif font-semibold",
                                  isActive
                                    ? "text-base sm:text-xl text-[#2A1650]"
                                    : "text-sm text-[#6B6577]"
                                )}
                              >
                                {domain.short}
                              </span>
                            </div>
                            <p
                              className={cn(
                                "mt-0.5 text-xs sm:text-sm text-[#6B6577]",
                                isActive ? "opacity-100" : "opacity-0"
                              )}
                            >
                              {domain.detail}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              }}
            </AutoRotator>
          </div>

          {/* Sur ordinateur (>= 768 px) : grille synchronisée + double marquee en sens inverse */}
          <div className="hidden md:block lg:col-span-7 space-y-4">
            <div className="grid grid-cols-4 gap-2.5">
              {domains.items.map((domain, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "flex min-h-[44px] flex-col items-start gap-1 rounded-[14px] border p-3 text-left transition-all duration-200 cursor-pointer active:scale-[0.98]",
                      isActive
                        ? "border-[#6F42B8] bg-[#F6F4FA] shadow-sm"
                        : "border-[#E5DFF0] bg-white hover:border-[#8257C5]/60"
                    )}
                  >
                    <ContentIcon
                      name={domain.icon}
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-[#6F42B8]" : "text-[#8257C5]"
                      )}
                    />
                    <span className="text-xs font-semibold text-[#2A1650] leading-tight">
                      {domain.short}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <Marquee
                items={domains.marqueeForward}
                label="Premiers domaines ouverts"
              />
              <Marquee
                items={domains.marqueeReverse}
                reverse
                label="Autres domaines ouverts"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
