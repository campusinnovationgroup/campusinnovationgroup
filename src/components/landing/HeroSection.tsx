import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { mediaConfig } from "@/config/media";
import { siteConfig } from "@/config/site";
import { BootcampCountdown } from "@/components/landing/BootcampCountdown";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const { heroImage } = mediaConfig;
  const { hero } = homeContent;

  return (
    <section
      id="hero"
      className="relative overflow-x-clip bg-[#8257C5] pt-16 sm:pt-[72px] text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-4 md:grid-cols-12 md:gap-6 lg:min-h-[540px] lg:max-h-[680px]">
          {/* Sur mobile : image en haut, posée sur une fine ligne discrète. Sur tablette/ordinateur : à droite sur le bord bas. */}
          <div className="order-1 md:order-2 relative md:col-span-6 lg:col-span-7 flex justify-center md:justify-end self-end pt-3 md:pt-6 border-b border-white/25 md:border-b-0">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              width={heroImage.width}
              height={heroImage.height}
              priority
              fetchPriority="high"
              sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 58vw"
              quality={72}
              className="block w-full max-w-[420px] md:max-w-full h-auto max-h-[200px] sm:max-h-[250px] md:max-h-[400px] lg:max-h-[500px] object-contain object-bottom"
            />
            <span className="pointer-events-none absolute bottom-1.5 right-1 sm:right-2 select-none text-[11px] leading-none text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
              {heroImage.caption}
            </span>
          </div>

          {/* Sur mobile : textes et boutons sous l'image. Sur tablette/ordinateur : à gauche. */}
          <div className="order-2 md:order-1 md:col-span-6 lg:col-span-5 pt-1 pb-6 md:py-10 lg:py-14 space-y-3 sm:space-y-4">
            <h1 className="font-serif text-[clamp(1.5rem,3.1vw+0.72rem,2.75rem)] font-semibold leading-[1.13] text-white">
              {hero.title}
            </h1>

            <p className="max-w-[40ch] text-xs sm:text-base lg:text-[17px] leading-snug sm:leading-relaxed text-white">
              {hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                variant="white"
                size="lg"
                className="text-[#6F42B8] hover:text-[#2A1650]"
              >
                <Link href="/postuler">
                  <span>{hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Link
                href="/#programme"
                className="inline-flex min-h-[44px] items-center justify-center px-2 py-2 text-xs sm:text-sm font-medium text-white underline underline-offset-4 hover:text-[#FEF3C7]"
              >
                {hero.secondaryCta}
              </Link>
            </div>

            <p className="min-h-[1.5rem] text-xs sm:text-sm text-white">
              <BootcampCountdown tone="dark" />
              Candidatures jusqu&apos;au{" "}
              {siteConfig.dates.applicationDeadlineShortLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
