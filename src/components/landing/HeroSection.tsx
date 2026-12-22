"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { mediaConfig } from "@/config/media";
import { Button } from "@/components/ui/button";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_DISTANCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function HeroSection() {
  const { heroImage } = mediaConfig;
  const { hero } = homeContent;
  const { effectiveMode, isReduced, isMobile } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  const words = hero.title.split(" ");
  const desktopParallaxEnabled =
    effectiveMode === "full" && !isReduced && !isMobile;

  useEffect(() => {
    if (!desktopParallaxEnabled || typeof window === "undefined") return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      if (window.innerWidth < 1024) {
        setParallaxY(0);
        return;
      }
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0) return;
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      const maxOffset = Math.min(20, MOTION_DISTANCE.parallaxMax);
      setParallaxY(Number((progress * maxOffset).toFixed(1)));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [desktopParallaxEnabled]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#2A1650] pt-16 sm:pt-[72px] text-white"
    >
      <div className="relative flex flex-col md:min-h-[620px] lg:h-[min(calc(100svh-72px),880px)] lg:min-h-[640px] lg:max-h-[880px] md:justify-end lg:justify-center">
        {/* Image LCP du hero */}
        <div className="relative w-full aspect-[4/3] h-[36svh] min-h-[210px] max-h-[300px] overflow-hidden md:absolute md:inset-0 md:aspect-auto md:h-full md:min-h-0 md:max-h-none">
          <div
            className={cn(
              "relative h-full w-full",
              !isReduced && effectiveMode === "full" && "cig-hero-img-enter"
            )}
            style={
              desktopParallaxEnabled && parallaxY !== 0
                ? { transform: `translate3d(0, ${parallaxY}px, 0)` }
                : undefined
            }
          >
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              quality={72}
              placeholder="blur"
              blurDataURL={heroImage.blurDataURL}
              className="object-cover object-[52%_55%] md:object-[52%_45%] lg:object-[55%_50%]"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#2A1650] via-[#2A1650]/75 to-transparent md:hidden"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block lg:hidden absolute inset-0"
            style={{
              background:
                "linear-gradient(0deg, rgba(42, 22, 80, 0.96) 0%, rgba(42, 22, 80, 0.88) 42%, rgba(42, 22, 80, 0.28) 70%, rgba(42, 22, 80, 0.04) 100%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(42, 22, 80, 0.94) 0%, rgba(42, 22, 80, 0.88) 42%, rgba(42, 22, 80, 0.54) 60%, rgba(42, 22, 80, 0.08) 84%, rgba(42, 22, 80, 0) 100%)",
            }}
          />

          {!isReduced && effectiveMode === "full" && (
            <div
              aria-hidden="true"
              className="cig-hero-veil-reveal pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[62%] origin-left"
              style={{
                background:
                  "linear-gradient(90deg, rgba(42, 22, 80, 0.25) 0%, rgba(42, 22, 80, 0) 100%)",
              }}
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-6 rounded-[18px] border border-[#B8862D]/45"
          />

          <span className="pointer-events-none absolute bottom-2 right-3 md:bottom-8 md:right-9 z-10 select-none text-[11px] leading-none text-white/70 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
            {heroImage.caption}
          </span>
        </div>

        {/* Hero ultra-condensé : titre + sous-titre + boutons */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-2 pb-4 sm:px-6 md:pb-10 lg:py-12 lg:px-8">
          <div className="max-w-lg lg:max-w-[540px] space-y-2.5 sm:space-y-4">
            <h1 className="font-serif text-[clamp(1.5rem,3.4vw+0.72rem,2.9rem)] font-semibold leading-[1.14] text-white">
              {words.map((word, idx) => (
                <React.Fragment key={`${word}-${idx}`}>
                  <span className="inline-block overflow-hidden align-bottom py-[0.03em]">
                    <span
                      className="cig-hero-word"
                      style={{ "--word-i": idx } as React.CSSProperties}
                    >
                      {word}
                    </span>
                  </span>
                  {idx < words.length - 1 ? " " : null}
                </React.Fragment>
              ))}
            </h1>

            <p className="max-w-[44ch] text-xs sm:text-base lg:text-lg leading-snug sm:leading-relaxed text-white/90">
              {hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1">
              <Button
                asChild
                size="lg"
                className="border border-white/35 bg-[#6F42B8] text-white hover:bg-[#7D4EC9] shadow-[0_6px_20px_-6px_rgba(18,8,40,0.6)]"
              >
                <Link href="/postuler">
                  <span>{hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Link
                href="/#programme"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] px-3 py-2 text-xs sm:text-sm font-medium text-white/95 underline underline-offset-4 transition-colors duration-150 hover:text-white md:border md:border-white/30 md:bg-white/10 md:px-5 md:no-underline md:hover:bg-white/20 active:scale-[0.98]"
              >
                {hero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
