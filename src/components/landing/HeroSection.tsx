import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandEmblem } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { BootcampCountdown } from "@/components/landing/BootcampCountdown";

export function HeroSection() {
  const subtitle = siteConfig.hero.subtitleTemplate.replace(
    "{dates}",
    siteConfig.dates.bootcampDatesShortLabel
  );

  return (
    <section className="relative overflow-hidden bg-white pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(130,87,197,0.14)_0%,rgba(130,87,197,0)_70%)] sm:h-[540px] sm:w-[540px]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="min-w-0 lg:col-span-7 space-y-6">
          <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            {siteConfig.hero.eyebrow}
          </p>

          <h1 className="font-serif text-[clamp(1.75rem,3.6vw+0.85rem,2.85rem)] font-semibold leading-[1.15] text-[#2A1650]">
            {siteConfig.hero.title}
          </h1>

          <p className="max-w-[70ch] text-base sm:text-lg leading-relaxed text-[#6B6577]">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-2">
            <Button asChild size="lg">
              <Link href="/postuler">
                <span>Postuler au bootcamp</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/#programme">Découvrir le programme</Link>
            </Button>
          </div>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-[#EFEAF7] max-w-xl">
            <div className="flex items-center gap-2 text-sm text-[#2A1650]">
              <CalendarDays
                className="h-4 w-4 shrink-0 text-[#6F42B8]"
                aria-hidden="true"
              />
              <BootcampCountdown />
            </div>
            <p className="text-xs sm:text-sm text-[#6B6577]">
              Date limite de candidature :{" "}
              <span className="font-medium text-[#2A1650]">
                {siteConfig.dates.applicationDeadlineLabel}
              </span>
            </p>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5 flex items-center justify-center">
          <div className="relative flex w-full max-w-[256px] sm:max-w-[320px] aspect-square items-center justify-center rounded-[28px] border border-[#E6DDF5] bg-gradient-to-br from-[#F6F4FA] via-white to-[#EFE9F9] p-8 sm:p-10 shadow-[0_18px_48px_-18px_rgba(111,66,184,0.2)]">
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-[20px] border border-[#B8862D]/20"
            />
            <BrandEmblem
              variant="color"
              className="relative h-[62%] w-[62%]"
              decorative={true}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
