"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { AutoRotator } from "@/components/ui/AutoRotator";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function PartnersSection() {
  const { partners } = homeContent;
  const { effectiveMode, isMobile, isTouchDevice } = useMotionPreferences();
  const [activeIndex, setActiveIndex] = useState(0);
  const [fillOrigin, setFillOrigin] = useState({ x: 50, y: 50, hover: false });

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "partenaires") {
        setActiveIndex(0);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  const enableHoverFill =
    effectiveMode === "full" && !isMobile && !isTouchDevice;

  return (
    <section
      id="partenaires"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
        <MotionReveal className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {partners.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              {partners.title}
            </h2>
          </div>

          <div className="hidden lg:block shrink-0">
            <PartnerCtaButton
              ctaLabel={partners.cta}
              enableHoverFill={enableHoverFill}
              fillOrigin={fillOrigin}
              onFillChange={setFillOrigin}
            />
          </div>
        </MotionReveal>

        {/* Style 3 : « Pile de cartes » empilées avec décalage 8 px, rotation 2° et échelle 0,95 */}
        <AutoRotator
          count={partners.items.length}
          intervalMs={4000}
          activeIndex={activeIndex}
          onIndexChange={setActiveIndex}
          progressStyle="bar"
          compactControls
          label="Manières de soutenir le bootcamp"
          itemLabels={partners.items.map((item) => item.short)}
          className="mx-auto max-w-xl"
        >
          {({ prevIndex, isStatic, isHydrated }) => {
            if (isStatic) {
              return (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {partners.items.map((way) => (
                    <article
                      key={way.id}
                      className="rounded-[16px] border border-[#E5DFF0] bg-[#FBF9FE] p-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F4FA] text-[#6F42B8]">
                          <ContentIcon name={way.icon} className="h-4 w-4" />
                        </span>
                        <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                          {way.short}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm text-[#6B6577]">{way.detail}</p>
                    </article>
                  ))}
                </div>
              );
            }

            const total = partners.items.length;

            return (
              <div
                data-rotator-stage="partners"
                className="cig-rotator-stage relative h-[156px] sm:h-[172px] w-full pt-1 pb-5"
              >
                {partners.items.map((way, idx) => {
                  const rank = (idx - activeIndex + total) % total;
                  const isFront = rank === 0;
                  const isLeaving = idx === prevIndex && !isFront;
                  const scale = Math.max(0.85, 1 - rank * 0.05);
                  const yShift = rank * 8;
                  const rotDeg =
                    rank === 0 ? 0 : rank % 2 === 1 ? 2 : -2;

                  return (
                    <article
                      key={way.id}
                      aria-hidden={!isFront}
                      inert={isHydrated && !isFront ? true : undefined}
                      style={{
                        zIndex: 30 - rank * 5,
                        transform: `translate3d(0, ${yShift}px, 0) scale(${scale}) rotate(${rotDeg}deg)`,
                      }}
                      className={cn(
                        "cig-rotator-slide absolute inset-x-0 top-1 rounded-[18px] border bg-white p-4 sm:p-5 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        isFront
                          ? "border-[#6F42B8]/35 shadow-[0_14px_30px_-18px_rgba(42,22,80,0.28)]"
                          : "border-[#E5DFF0] bg-[#FBF9FE] pointer-events-none",
                        isLeaving && "cig-card-fly-left"
                      )}
                    >
                      <div
                        className={cn(
                          "transition-opacity duration-200",
                          isFront ? "opacity-100" : "opacity-0 invisible"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F4FA] text-[#6F42B8]">
                            <ContentIcon name={way.icon} className="h-4 w-4" />
                          </span>
                          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#2A1650]">
                            {way.short}
                          </h3>
                        </div>
                        <p className="mt-2.5 text-sm sm:text-base text-[#4F485F]">
                          {way.detail}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          }}
        </AutoRotator>

        <div className="lg:hidden">
          <PartnerCtaButton
            ctaLabel={partners.cta}
            enableHoverFill={enableHoverFill}
            fillOrigin={fillOrigin}
            onFillChange={setFillOrigin}
          />
        </div>

        {siteConfig.partners.length > 0 && (
          <div className="border-t border-[#EFEAF7] pt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6577]">
              Partenaires confirmés
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {siteConfig.partners.map((partner) => (
                <div
                  key={partner.id}
                  className="rounded-[12px] border border-[#E6DDF5] bg-white px-4 py-2 text-sm font-medium text-[#2A1650]"
                >
                  {partner.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface PartnerCtaButtonProps {
  ctaLabel: string;
  enableHoverFill: boolean;
  fillOrigin: { x: number; y: number; hover: boolean };
  onFillChange: React.Dispatch<
    React.SetStateAction<{ x: number; y: number; hover: boolean }>
  >;
}

function PartnerCtaButton({
  ctaLabel,
  enableHoverFill,
  fillOrigin,
  onFillChange,
}: PartnerCtaButtonProps) {
  return (
    <Link
      href="/partenaires"
      onPointerMove={(e) => {
        if (!enableHoverFill) return;
        const rect = e.currentTarget.getBoundingClientRect();
        onFillChange({
          x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
          y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
          hover: true,
        });
      }}
      onPointerLeave={() =>
        onFillChange((prev) => ({ ...prev, hover: false }))
      }
      className="group relative inline-flex h-11 min-h-[44px] md:h-12 w-full sm:w-auto items-center justify-center gap-2 overflow-hidden rounded-[12px] border border-[#6F42B8] px-5 text-sm sm:text-base font-medium text-[#6F42B8] transition-colors duration-200 hover:text-white active:scale-[0.98]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[12px] bg-[#6F42B8] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: fillOrigin.hover ? "scale(2.4)" : "scale(0)",
          transformOrigin: `${fillOrigin.x}% ${fillOrigin.y}%`,
        }}
      />
      <span className="relative z-10">{ctaLabel}</span>
      <ArrowRight className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
