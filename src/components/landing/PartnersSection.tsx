"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  ChevronDown,
  Gift,
  Target,
  UserCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

const SUPPORT_WAYS = [
  {
    icon: Banknote,
    title: "Financement",
    description:
      "Soutenir l'organisation du bootcamp, le prototypage des équipes et les bourses d'amorçage.",
  },
  {
    icon: Gift,
    title: "Prix et lots",
    description:
      "Récompenser les projets les plus aboutis par des dotations financières, matérielles ou logicielles.",
  },
  {
    icon: UserCheck,
    title: "Mentors et experts",
    description:
      "Mettre à disposition des dirigeants, cadres ou spécialistes métiers pour guider les étudiants.",
  },
  {
    icon: Target,
    title: "Problème réel à résoudre",
    description:
      "Soumettre une problématique opérationnelle vécue dans votre organisation pour en faire un sujet de projet.",
  },
] as const;

const PUZZLE_OFFSETS = [
  { x: -24, y: 0 },
  { x: 0, y: -24 },
  { x: 0, y: 24 },
  { x: 24, y: 0 },
] as const;

export function PartnersSection() {
  const { effectiveMode, isMobile, isTouchDevice, compactMobile } =
    useMotionPreferences();
  const [openIdx, setOpenIdx] = useState(0);
  const [fillOrigin, setFillOrigin] = useState({ x: 50, y: 50, hover: false });
  const baseId = useId();

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "partenaires") {
        setOpenIdx(0);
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
      className="scroll-mt-20 overflow-x-clip bg-white py-6 md:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="flex flex-col gap-3 md:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              Pour les entreprises et institutions
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
              Associez votre organisation à des talents formés sur vos réalités.
            </h2>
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
            <span className="relative z-10">Devenir partenaire</span>
            <ArrowRight className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </MotionReveal>

        <div className="mt-4 md:mt-10 grid gap-2 md:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_WAYS.map((way, idx) => {
            const Icon = way.icon;
            const isOpen = !compactMobile || openIdx === idx;
            const panelId = `${baseId}-way-${idx}`;
            const offset = PUZZLE_OFFSETS[idx];

            return (
              <MotionReveal
                key={way.title}
                variant={isMobile ? "fadeIn" : "puzzle"}
                offsetX={offset.x}
                offsetY={offset.y}
                delay={idx * 0.06}
                className="min-w-0 rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] px-3 py-1.5 md:p-5"
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2.5 text-left md:hidden cursor-pointer active:scale-[0.98]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E6DDF5] bg-white text-[#6F42B8]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className="font-serif text-base font-semibold text-[#2A1650]">
                        {way.title}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-4.5 w-4.5 shrink-0 text-[#6F42B8] transition-transform duration-300",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  <span className="hidden md:block">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white border border-[#E6DDF5] text-[#6F42B8]">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="mt-3.5 block font-serif text-base font-semibold text-[#2A1650]">
                      {way.title}
                    </span>
                  </span>
                </h3>

                <div
                  id={panelId}
                  data-open={isOpen ? "true" : "false"}
                  className={cn(
                    "cig-collapsible-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isOpen
                      ? "grid-rows-[1fr]"
                      : "grid-rows-[0fr] md:grid-rows-[1fr]"
                  )}
                >
                  <div
                    className={cn(
                      "cig-collapsible-inner overflow-hidden transition-[opacity,transform] duration-300",
                      isOpen
                        ? "visible opacity-100 translate-y-0"
                        : "invisible opacity-0 -translate-y-1 md:visible md:opacity-100 md:translate-y-0"
                    )}
                  >
                    <p className="pt-2 text-sm leading-relaxed text-[#6B6577] md:pt-1.5">
                      {way.description}
                    </p>
                  </div>
                </div>
              </MotionReveal>
            );
          })}
        </div>

        {siteConfig.partners.length > 0 && (
          <div className="mt-8 sm:mt-10 border-t border-[#EFEAF7] pt-6 sm:pt-8">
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
