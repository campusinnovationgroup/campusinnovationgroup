"use client";

import React from "react";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { StoryText } from "@/components/ui/StoryText";

export function ProblemSection() {
  const { problem } = homeContent;

  return (
    <section className="overflow-x-clip bg-[#F6F4FA] py-5 md:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            {problem.eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
            {problem.title}
          </h2>
        </MotionReveal>

        {/* Histoire en 3 étapes affichées une à la fois (scrollytelling desktop + carrousel mobile) */}
        <StoryText items={problem.stories} label="Trois constats clés" />

        <MotionReveal
          variant="blurReveal"
          className="mx-auto max-w-[70ch] text-center"
        >
          <p className="font-serif text-[15px] leading-snug sm:text-lg font-medium text-[#2A1650]">
            {problem.closingLine}
          </p>
        </MotionReveal>
      </div>
    </section>
  );
}
