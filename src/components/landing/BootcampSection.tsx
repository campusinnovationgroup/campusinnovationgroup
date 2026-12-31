"use client";

import React from "react";
import Link from "next/link";
import { homeContent } from "@/content/fr";
import { TabPanel } from "@/components/ui/TabPanel";
import { DomainRotator } from "@/components/landing/DomainRotator";

export function BootcampSection() {
  const { bootcamp } = homeContent;

  return (
    <section
      id="bootcamp"
      className="relative scroll-mt-20 overflow-x-clip bg-[#8257C5] py-10 md:py-16 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-[clamp(1.4rem,2.3vw+0.75rem,2.1rem)] font-semibold text-white">
              {bootcamp.title}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-white">
              {bootcamp.subtitle}
            </p>
          </div>

          <Link
            href="/programme"
            className="inline-flex min-h-[44px] items-center self-start px-1 text-sm font-medium text-white underline underline-offset-4 hover:text-[#FEF3C7]"
          >
            {bootcamp.drawerTrigger}
          </Link>
        </div>

        {/* Zone de contenu blanche nette et aérée sur le fond violet clair #8257C5 */}
        <div className="rounded-[20px] bg-white p-5 sm:p-8 text-[#2A1650] shadow-xs space-y-6">
          <TabPanel
            ariaLabel="Programme des trois jours du bootcamp"
            variant="light"
            items={bootcamp.days.map((day) => ({
              id: day.id,
              label: day.tabLabel,
              content: (
                <div className="space-y-3">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#2A1650]">
                    {day.title}
                  </h3>
                  <ul className="grid gap-2.5 sm:grid-cols-3 text-sm text-[#4F485F]">
                    {day.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8257C5]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            }))}
          />

          <div className="border-t border-[#EFEAF7] pt-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-serif text-base font-semibold text-[#2A1650]">
              3 projets mis à l&apos;honneur
            </h3>
            <p className="text-sm text-[#6B6577]">
              Mentorat · 2e édition · Visibilité
            </p>
          </div>

          <div className="border-t border-[#EFEAF7] pt-5">
            <DomainRotator />
          </div>
        </div>
      </div>
    </section>
  );
}
