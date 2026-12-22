"use client";

import React, { useEffect, useId, useState } from "react";
import { Plus } from "lucide-react";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { AutoRotator } from "@/components/ui/AutoRotator";
import { InfoDrawer } from "@/components/ui/InfoDrawer";
import { cn } from "@/lib/utils";

export function FaqSection() {
  const { faq } = homeContent;
  const [drawerOpenId, setDrawerOpenId] = useState<string | null>(faq.items[0].id);
  const [staticOpenId, setStaticOpenId] = useState<string | null>(faq.items[0].id);
  const baseId = useId();

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "faq") {
        setStaticOpenId((prev) => prev ?? faq.items[0].id);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, [faq.items]);

  return (
    <section
      id="faq"
      className="scroll-mt-20 overflow-x-clip bg-[#F6F4FA] py-5 md:py-14"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
        <MotionReveal className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {faq.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              {faq.title}
            </h2>
          </div>

          <InfoDrawer
            triggerLabel={faq.drawerTrigger}
            title={faq.drawerTitle}
            variant="light"
          >
            <div className="space-y-2.5">
              {faq.items.map((item) => {
                const isOpen = drawerOpenId === item.id;
                const panelId = `${baseId}-drawer-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "rounded-[14px] border bg-[#FBF9FE] px-4 transition-colors duration-150",
                      isOpen ? "border-[#6F42B8]/45" : "border-[#EFEAF7]"
                    )}
                  >
                    <h4 className="m-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setDrawerOpenId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2.5 text-left font-serif text-[15px] font-medium text-[#2A1650] cursor-pointer"
                      >
                        <span className="min-w-0 break-words">{item.question}</span>
                        <Plus
                          aria-hidden="true"
                          className={cn(
                            "h-4 w-4 shrink-0 text-[#6F42B8] transition-transform duration-200",
                            isOpen && "rotate-45"
                          )}
                        />
                      </button>
                    </h4>
                    <div
                      id={panelId}
                      aria-hidden={!isOpen}
                      className={cn(
                        "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-3.5 text-sm leading-relaxed text-[#6B6577]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </InfoDrawer>
        </MotionReveal>

        {/* Style 1 : « Spotlight » avec carte verre dépoli, question masquée, réponse différée 400 ms et grand numéro rempli */}
        <AutoRotator
          count={faq.items.length}
          intervalMs={6000}
          progressStyle="ring"
          compactControls
          label="Questions fréquentes"
          itemLabels={faq.items.map((item) => item.question)}
          className="mx-auto max-w-3xl"
        >
          {({ activeIndex, prevIndex, isStatic, isHydrated }) => {
            if (isStatic) {
              return (
                <div className="grid gap-2">
                  {faq.items.map((item) => {
                    const isOpen = staticOpenId === item.id;
                    const panelId = `${baseId}-static-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className="rounded-[14px] border border-[#E5DFF0] bg-white px-4"
                      >
                        <h3 className="m-0">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() =>
                              setStaticOpenId((prev) =>
                                prev === item.id ? null : item.id
                              )
                            }
                            className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2 text-left font-serif text-[15px] font-medium text-[#2A1650] cursor-pointer"
                          >
                            <span>{item.question}</span>
                            <Plus
                              aria-hidden="true"
                              className={cn(
                                "h-4 w-4 shrink-0 text-[#6F42B8] transition-transform duration-150",
                                isOpen && "rotate-45"
                              )}
                            />
                          </button>
                        </h3>
                        <div
                          id={panelId}
                          aria-hidden={!isOpen}
                          className={cn(
                            "grid transition-[grid-template-rows] duration-150",
                            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          )}
                        >
                          <div className="overflow-hidden">
                            <p className="pb-3 text-sm leading-relaxed text-[#6B6577]">
                              {item.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            }

            const progressRatio = (activeIndex + 1) / faq.items.length;
            const numLabel = String(activeIndex + 1).padStart(2, "0");
            const numClipId = `${baseId}-faq-num-clip`;

            return (
              <div
                data-rotator-stage="faq"
                className="cig-rotator-stage relative max-h-[45svh] overflow-hidden rounded-[20px] border border-[#8257C5]/35 bg-white/75 p-4 sm:p-6 backdrop-blur-md shadow-[0_18px_38px_-24px_rgba(42,22,80,0.22)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#8257C5]/10 blur-2xl"
                />

                <div className="relative flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-6">
                  <div className="grid min-w-0 flex-1 items-center">
                    {faq.items.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      const isLeaving = idx === prevIndex && idx !== activeIndex;
                      return (
                        <article
                          key={item.id}
                          aria-hidden={!isActive}
                          inert={isHydrated && !isActive ? true : undefined}
                          className={cn(
                            "cig-rotator-slide col-start-1 row-start-1 min-w-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                            isActive
                              ? "relative opacity-100 translate-y-0"
                              : isLeaving
                                ? "pointer-events-none opacity-0 -translate-y-6 invisible"
                                : "pointer-events-none opacity-0 translate-y-6 invisible"
                          )}
                        >
                          <div className="overflow-hidden">
                            <h3
                              className={cn(
                                "font-serif text-lg sm:text-2xl font-semibold leading-snug text-[#2A1650]",
                                isActive && "cig-faq-q-mask"
                              )}
                            >
                              {item.question}
                            </h3>
                          </div>
                          <p
                            className={cn(
                              "mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-[#4F485F]",
                              isActive && "cig-faq-answer-active"
                            )}
                          >
                            {item.answer}
                          </p>
                        </article>
                      );
                    })}
                  </div>

                  {/* Grand numéro en contour qui se remplit progressivement */}
                  <div
                    aria-hidden="true"
                    className="flex items-center justify-end shrink-0"
                  >
                    <svg
                      viewBox="0 0 84 64"
                      className="h-11 w-14 sm:h-16 sm:w-20"
                    >
                      <defs>
                        <clipPath id={numClipId}>
                          <rect
                            x="0"
                            y={64 - Math.round(64 * progressRatio)}
                            width="84"
                            height={Math.round(64 * progressRatio)}
                          />
                        </clipPath>
                      </defs>
                      <text
                        x="42"
                        y="52"
                        textAnchor="middle"
                        fontSize="48"
                        fontWeight="700"
                        fill="none"
                        stroke="#8257C5"
                        strokeOpacity="0.45"
                        strokeWidth="1.5"
                      >
                        {numLabel}
                      </text>
                      <text
                        x="42"
                        y="52"
                        textAnchor="middle"
                        fontSize="48"
                        fontWeight="700"
                        fill="#6F42B8"
                        clipPath={`url(#${numClipId})`}
                      >
                        {numLabel}
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            );
          }}
        </AutoRotator>
      </div>
    </section>
  );
}
