"use client";

import React, { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { siteConfig } from "@/config/site";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { MobileCarousel } from "@/components/ui/MobileCarousel";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function MentorsSection() {
  const mentors = siteConfig.mentors;
  const { effectiveMode } = useMotionPreferences();
  const [introExpanded, setIntroExpanded] = useState(false);
  const introId = useId();

  return (
    <section className="overflow-x-clip bg-[#F6F4FA] py-6 md:py-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Mentors et experts
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Des retours d&apos;expérience ancrés dans l&apos;écosystème béninois.
          </h2>
          <p
            id={introId}
            className={cn(
              "mt-2 text-xs sm:text-base text-[#6B6577]",
              !introExpanded && "max-md:line-clamp-2"
            )}
          >
            Des entrepreneurs et praticiens qui ont vécu les difficultés réelles
            de l&apos;écosystème béninois viendront témoigner, challenger les
            hypothèses et accompagner les équipes pendant et après le bootcamp.
          </p>
          <button
            type="button"
            aria-expanded={introExpanded}
            aria-controls={introId}
            onClick={() => setIntroExpanded((prev) => !prev)}
            className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#6F42B8] underline underline-offset-4 md:hidden cursor-pointer"
          >
            <span>{introExpanded ? "Réduire" : "Lire la suite"}</span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                introExpanded && "rotate-180"
              )}
            />
          </button>
        </MotionReveal>

        {mentors.length === 0 ? (
          <MotionReveal delay={0.08} className="mt-4 md:mt-10">
            <ViewportPause>
              {(paused) => (
                <div className="relative overflow-hidden rounded-[16px] border border-dashed border-[#D3C6EA] bg-white px-4 py-5 md:px-6 md:py-10 text-center">
                  {/* Shimmer très discret en attente des profils confirmés */}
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
                    Annonce prochaine des mentors
                  </p>
                  <p className="relative mt-1.5 text-xs sm:text-sm text-[#6B6577]">
                    La liste des mentors et experts confirmés sera publiée ici avant le
                    lancement du bootcamp.
                  </p>
                </div>
              )}
            </ViewportPause>
          </MotionReveal>
        ) : (
          <div className="mt-7 sm:mt-10">
            <MobileCarousel
              label="Mentors et experts confirmés"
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
