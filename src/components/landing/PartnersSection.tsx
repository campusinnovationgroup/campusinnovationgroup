"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  Handshake,
  Target,
  UserCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

const SUPPORT_WAYS = [
  {
    icon: Handshake,
    title: "Soutenir le bootcamp.",
  },
  {
    icon: Gift,
    title: "Offrir des lots ou des services.",
  },
  {
    icon: UserCheck,
    title: "Devenir mentor.",
  },
  {
    icon: Target,
    title: "Proposer un problème réel.",
  },
] as const;

const PUZZLE_OFFSETS = [
  { x: -24, y: 0 },
  { x: 0, y: -24 },
  { x: 0, y: 24 },
  { x: 24, y: 0 },
] as const;

export function PartnersSection() {
  const { effectiveMode, isMobile, isTouchDevice } = useMotionPreferences();
  const [fillOrigin, setFillOrigin] = useState({ x: 50, y: 50, hover: false });

  const enableHoverFill =
    effectiveMode === "full" && !isMobile && !isTouchDevice;

  return (
    <section
      id="partenaires"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="flex flex-col gap-3 md:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              Entreprises
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              Entreprises : investissez dans la relève.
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

        <div className="mt-4 md:mt-8 grid gap-2.5 md:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_WAYS.map((way, idx) => {
            const Icon = way.icon;
            const offset = PUZZLE_OFFSETS[idx];

            return (
              <MotionReveal
                key={way.title}
                variant={isMobile ? "fadeIn" : "puzzle"}
                offsetX={offset.x}
                offsetY={offset.y}
                delay={idx * 0.06}
                className="flex min-w-0 items-center gap-3 rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] p-3.5 md:flex-col md:items-start md:p-5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E6DDF5] bg-white text-[#6F42B8]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="font-serif text-sm sm:text-base font-semibold text-[#2A1650]">
                  {way.title}
                </span>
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
