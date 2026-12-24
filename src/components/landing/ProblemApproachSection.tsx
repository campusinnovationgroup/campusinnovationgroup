"use client";

import React, { useEffect, useState } from "react";
import { homeContent } from "@/content/fr";
import { KeywordStepper } from "@/components/ui/KeywordStepper";

export function ProblemApproachSection() {
  const { problemApproach } = homeContent;
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "programme") {
        setActiveStageIdx(0);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  return (
    <section
      id="programme"
      className="scroll-mt-20 overflow-x-clip bg-[#F6F4FA] py-5 md:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[70ch] space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {problemApproach.eyebrow}
            </p>
            <h2 className="font-serif text-[clamp(1.28rem,2.1vw+0.68rem,1.9rem)] font-semibold leading-snug text-[#2A1650]">
              {problemApproach.strongPhrase}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6577]">
              {problemApproach.summaryLine}
            </p>
          </div>

          <div className="inline-flex items-baseline gap-2 self-start rounded-[12px] border border-[#E6DDF5] bg-white px-3.5 py-1.5 shrink-0">
            <span className="font-serif text-xl sm:text-2xl font-semibold text-[#6F42B8] tabular-nums">
              {problemApproach.countValue}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#2A1650]">
              {problemApproach.countLabel}
            </span>
          </div>
        </div>

        <KeywordStepper
          ariaLabel="Parcours du programme en six étapes"
          stages={problemApproach.stages}
          activeIndex={activeStageIdx}
          onActiveIndexChange={setActiveStageIdx}
        />

        <p className="text-center font-serif text-sm sm:text-base font-medium text-[#2A1650]">
          {problemApproach.closingLine}
        </p>
      </div>
    </section>
  );
}
