"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { homeContent } from "@/content/fr";
import { Button } from "@/components/ui/button";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { RevealCard } from "@/components/ui/RevealCard";
import { ContentIcon } from "@/components/ui/ContentIcon";

export function FellowsSection() {
  const { fellows } = homeContent;
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section
      id="fellows"
      className="scroll-mt-20 overflow-x-clip bg-[#EFEAF8] py-5 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="rounded-[20px] border border-[#DDD2F2] bg-white/85 p-4 sm:p-8 lg:p-10 shadow-[0_10px_30px_-14px_rgba(42,22,80,0.12)] space-y-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0 max-w-[70ch] space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D6F5] bg-[#F6F4FA] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fellows.eyebrow}</span>
              </div>
              <h2 className="font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
                {fellows.title}
              </h2>
              <p className="text-xs sm:text-base text-[#6B6577]">
                {fellows.subtitle}
              </p>
            </div>

            <Button asChild size="lg" className="w-full sm:w-auto shrink-0">
              <Link href="/postuler?profil=fellow">
                <span>{fellows.cta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {fellows.items.map((item) => (
              <RevealCard
                key={item.id}
                id={item.id}
                short={item.short}
                detail={item.detail}
                icon={<ContentIcon name={item.icon} className="h-4 w-4" />}
                open={openId === item.id}
                onOpen={() => setOpenId(item.id)}
                onClose={() => setOpenId(null)}
              />
            ))}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
