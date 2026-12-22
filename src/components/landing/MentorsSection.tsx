"use client";

import React from "react";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { MobileCarousel } from "@/components/ui/MobileCarousel";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

const MENTOR_HIGHLIGHTS = [
  "Des témoignages sans filtre.",
  "Des conseils concrets.",
  "Un réseau pour avancer.",
] as const;

export function MentorsSection() {
  const mentors = siteConfig.mentors;
  const { effectiveMode } = useMotionPreferences();

  return (
    <section className="overflow-x-clip bg-[#F6F4FA] py-5 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Mentors
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
            Des entrepreneurs qui ont vécu le terrain.
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs sm:text-sm text-[#2A1650]">
            {MENTOR_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="rounded-full border border-[#E5DFF0] bg-white px-3.5 py-1.5 font-medium"
              >
                {item}
              </li>
            ))}
          </ul>
        </MotionReveal>

        {mentors.length === 0 ? (
          <MotionReveal delay={0.08} className="mt-4 md:mt-6">
            <ViewportPause>
              {(paused) => (
                <div className="relative overflow-hidden rounded-[16px] border border-dashed border-[#D3C6EA] bg-white px-4 py-4 md:px-6 md:py-6 text-center">
                  {effectiveMode === "full" && (
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#F6F4FA]/90 to-transparent",
                        !paused && "cig-shimmer-bar"
                      )}
                    />
                  )}
                  <p className="relative font-serif text-base sm:text-lg font-medium text-[#2A1650]">
                    Mentors annoncés prochainement.
                  </p>
                </div>
              )}
            </ViewportPause>
          </MotionReveal>
        ) : (
          <div className="mt-6 sm:mt-8">
            <MobileCarousel
              label="Mentors confirmés"
              itemLabels={mentors.map((item) => item.name)}
              desktopGridClassName="md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6"
            >
              {mentors.map((mentor, idx) => (
                <MotionReveal key={mentor.id} delay={idx * 0.06}>
                  <div className="flex min-w-0 items-center gap-4 rounded-[16px] border border-[#E6DDF5] bg-white p-5">
                    <MotionReveal
                      variant="circleReveal"
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#E6DDF5] bg-[#F6F4FA]"
                    >
                      <Image
                        src={mentor.photoUrl}
                        alt={mentor.name}
                        width={64}
                        height={64}
                        sizes="64px"
                        className="h-full w-full object-cover"
                      />
                    </MotionReveal>
                    <div className="min-w-0">
                      <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                        {mentor.name}
                      </h3>
                      <p className="text-sm text-[#6B6577]">{mentor.role}</p>
                      {mentor.organization && (
                        <p className="text-xs font-medium text-[#6F42B8]">
                          {mentor.organization}
                        </p>
                      )}
                    </div>
                  </div>
                </MotionReveal>
              ))}
            </MobileCarousel>
          </div>
        )}
      </div>
    </section>
  );
}
