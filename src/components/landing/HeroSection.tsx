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
      {/* Forme douce violet clair en arrière-plan à droite */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full bg-[#8257C5]/10 blur-3xl sm:h-[540px] sm:w-[540px]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.16em] text-[#8E6316]">
            {siteConfig.hero.eyebrow}
          </p>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.15] text-[#2A1650]">
            {siteConfig.hero.title}
          </h1>

          <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#6B6577]">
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
              <CalendarDays className="h-4 w-4 shrink-0 text-[#6F42B8]" aria-hidden="true" />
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

        {/* Emblème géométrique sobre à droite, aucune photo */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center rounded-[28px] border border-[#E6DDF5] bg-gradient-to-br from-[#F6F4FA] via-white to-[#EFE9F9] p-10 shadow-[0_18px_48px_-18px_rgba(111,66,184,0.2)]">
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-[20px] border border-[#B8862D]/20"
            />
            <BrandEmblem
              variant="color"
              className="relative h-40 w-40 sm:h-48 sm:w-48"
              decorative={true}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
