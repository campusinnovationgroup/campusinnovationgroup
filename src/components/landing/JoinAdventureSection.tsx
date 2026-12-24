"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { MobileCarousel } from "@/components/ui/MobileCarousel";
import { ContentIcon } from "@/components/ui/ContentIcon";
import { Button } from "@/components/ui/button";

export function JoinAdventureSection() {
  const { joinAdventure } = homeContent;
  const [activeCard, setActiveCard] = useState(0);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      const targetId = custom.detail?.id;
      if (!targetId) return;
      const idx = joinAdventure.cards.findIndex(
        (card) => card.anchorId === targetId
      );
      if (idx >= 0) {
        setActiveCard(idx);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, [joinAdventure.cards]);

  return (
    <section
      id="rejoindre"
      className="relative scroll-mt-20 overflow-x-clip bg-[#EFEAF8] py-5 md:py-12"
    >
      {/* Repères d'ancrage conservés pour la navigation existante */}
      <span id="mentors" className="absolute -top-20 left-0" aria-hidden="true" />
      <span id="fellows" className="absolute -top-20 left-0" aria-hidden="true" />
      <span
        id="partenaires"
        className="absolute -top-20 left-0"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            {joinAdventure.eyebrow}
          </p>
          <h2 className="mt-0.5 font-serif text-[clamp(1.3rem,2.2vw+0.7rem,1.9rem)] font-semibold text-[#2A1650]">
            {joinAdventure.title}
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#6B6577]">
            {joinAdventure.subtitle}
          </p>
        </div>

        <MobileCarousel
          label={joinAdventure.title}
          itemLabels={joinAdventure.cards.map((c) => c.badge)}
          activeIndex={activeCard}
          onIndexChange={setActiveCard}
          autoAdvanceMs={4500}
          desktopGridClassName="md:grid md:grid-cols-3 md:gap-4"
        >
          {joinAdventure.cards.map((card) => (
            <article
              key={card.id}
              className="flex h-full flex-col justify-between gap-4 rounded-[16px] border border-[#DDD2F2] bg-white p-4 sm:p-5 shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D6F5] bg-[#F6F4FA] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6F42B8]">
                  <ContentIcon name={card.icon} className="h-3.5 w-3.5" />
                  <span>{card.badge}</span>
                </div>

                <h3 className="font-serif text-base sm:text-lg font-semibold leading-snug text-[#2A1650]">
                  {card.title}
                </h3>

                <ul className="space-y-1.5 text-xs sm:text-sm text-[#4F485F]">
                  {card.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8862D]"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs font-medium text-[#78520E]">{card.note}</p>
              </div>

              <Button
                asChild
                variant={card.id === "fellows" ? "primary" : "secondary"}
                size="md"
                className="w-full"
              >
                <Link href={card.ctaHref}>
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
            </article>
          ))}
        </MobileCarousel>
      </div>
    </section>
  );
}
