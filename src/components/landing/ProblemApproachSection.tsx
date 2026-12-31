"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
      className="scroll-mt-20 overflow-x-clip bg-white py-10 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[65ch] space-y-1.5">
            <h2 className="font-serif text-[clamp(1.4rem,2.3vw+0.75rem,2.1rem)] font-semibold leading-snug text-[#2A1650]">
              {problemApproach.title}
            </h2>
            <p className="text-sm sm:text-base text-[#6B6577]">
              {problemApproach.strongPhrase}
            </p>
          </div>

          <Link
            href="/histoire"
            className="inline-flex min-h-[44px] items-center self-start sm:self-auto px-1 text-sm font-medium text-[#6F42B8] underline underline-offset-4 hover:text-[#2A1650] shrink-0"
          >
            {problemApproach.storyLinkLabel}
          </Link>
        </div>

        <KeywordStepper
          ariaLabel="Parcours du programme en six étapes"
          stages={problemApproach.stages}
          activeIndex={activeStageIdx}
          onActiveIndexChange={setActiveStageIdx}
        />
      </div>
    </section>
  );
}
