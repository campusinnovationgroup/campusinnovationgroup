"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { RevealCard } from "@/components/ui/RevealCard";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

export function PartnersSection() {
  const { partners } = homeContent;
  const { effectiveMode, isMobile, isTouchDevice } = useMotionPreferences();
  const [openId, setOpenId] = useState<string | null>(null);
  const [fillOrigin, setFillOrigin] = useState({ x: 50, y: 50, hover: false });

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "partenaires") {
        setOpenId(partners.items[0].id);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, [partners.items]);

  const enableHoverFill =
    effectiveMode === "full" && !isMobile && !isTouchDevice;

  return (
    <section
      id="partenaires"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
        <MotionReveal className="flex flex-col gap-3 md:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {partners.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              {partners.title}
            </h2>
            <p className="mt-1 text-xs sm:text-base text-[#6B6577]">
              {partners.subtitle}
            </p>
          </div>

          <Link
            href="/partenaires"
            onPointerMove={(e) => {
              if (!enableHoverFill) return;
              const rect = e.currentTarget.getBoundingClientRect();
              setFillOrigin({
                x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
                y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
                hover: true,
              });
            }}
            onPointerLeave={() =>
              setFillOrigin((prev) => ({ ...prev, hover: false }))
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
            <span className="relative z-10">{partners.cta}</span>
            <ArrowRight className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </MotionReveal>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {partners.items.map((way) => (
            <RevealCard
              key={way.id}
              id={way.id}
              short={way.short}
              detail={way.detail}
              icon={<ContentIcon name={way.icon} className="h-4 w-4" />}
              open={openId === way.id}
              onOpen={() => setOpenId(way.id)}
              onClose={() => setOpenId(null)}
            />
          ))}
        </div>

        {siteConfig.partners.length > 0 && (
          <div className="border-t border-[#EFEAF7] pt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6577]">
              Partenaires confirmés
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              {siteConfig.partners.map((partner) => (
                <div
                  key={partner.id}
                  className="rounded-[12px] border border-[#E6DDF5] bg-white px-4 py-2.5 text-sm font-medium text-[#2A1650]"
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
