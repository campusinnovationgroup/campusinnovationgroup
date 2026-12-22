"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { mediaConfig } from "@/config/media";
import { Button } from "@/components/ui/button";
import { BootcampCountdown } from "@/components/landing/BootcampCountdown";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_DISTANCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function HeroSection() {
  const { heroImage } = mediaConfig;
  const { effectiveMode, isReduced, isMobile } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  const subtitle = siteConfig.hero.subtitleTemplate.replace(
    "{dates}",
    siteConfig.dates.bootcampDatesShortLabel
  );
  const words = siteConfig.hero.title.split(" ");

  const desktopParallaxEnabled =
    effectiveMode === "full" && !isReduced && !isMobile;

  // Parallaxe discrète au défilement sur ordinateur uniquement (max 20 px)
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
        {/* Conteneur de l'image LCP du hero */}
        <div
          className="relative w-full aspect-[4/3] h-[36svh] min-h-[210px] max-h-[310px] overflow-hidden md:absolute md:inset-0 md:aspect-auto md:h-full md:min-h-0 md:max-h-none"
        >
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

          {/* Mobile (< 768 px) : jonction douce de 48 px vers le fond violet foncé */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#2A1650] via-[#2A1650]/75 to-transparent md:hidden"
          />

          {/* Tablette (768–1023 px) : voile vertical violet foncé pour texte en bas à gauche */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block lg:hidden absolute inset-0"
            style={{
              background:
                "linear-gradient(0deg, rgba(42, 22, 80, 0.94) 0%, rgba(42, 22, 80, 0.85) 38%, rgba(42, 22, 80, 0.25) 68%, rgba(42, 22, 80, 0.04) 100%)",
            }}
          />

          {/* Ordinateur (>= 1024 px) : voile dégradé de gauche (85%+) à droite (transparent) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(42, 22, 80, 0.92) 0%, rgba(42, 22, 80, 0.85) 38%, rgba(42, 22, 80, 0.42) 58%, rgba(42, 22, 80, 0.04) 84%, rgba(42, 22, 80, 0) 100%)",
            }}
          />

          {/* Révélation animée du voile de gauche vers la droite (700 ms) sans compromettre le contraste initial */}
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

          {/* Cadre fin or de cohérence visuelle sur ordinateur (1 px, marge 24 px) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-6 rounded-[18px] border border-[#B8862D]/45"
          />

          {/* Légende discrète (11 px, blanc à 70 % d'opacité) */}
          <span className="pointer-events-none absolute bottom-2 right-3 md:bottom-8 md:right-9 z-10 select-none text-[11px] leading-none text-white/70 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
            {heroImage.caption}
          </span>
        </div>

        {/* Contenu texte et actions (sous l'image sur mobile, à gauche sur tablette/desktop) */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-1 pb-3.5 sm:px-6 md:pb-10 lg:py-12 lg:px-8">
          <div className="max-w-lg lg:max-w-[540px] space-y-2 sm:space-y-4">
            <p className="cig-hero-eyebrow text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#F2D08A]">
              {siteConfig.hero.eyebrow}
            </p>

            <h1 className="font-serif text-[clamp(1.42rem,3.3vw+0.7rem,2.85rem)] font-semibold leading-[1.14] text-white">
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

            <p className="max-w-[48ch] text-xs sm:text-base lg:text-lg leading-snug sm:leading-relaxed text-white/90">
              {subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1">
              <Button
                asChild
                size="lg"
                className="border border-white/35 bg-[#6F42B8] text-white hover:bg-[#7D4EC9] shadow-[0_6px_20px_-6px_rgba(18,8,40,0.6)]"
              >
                <Link href="/postuler">
                  <span>Postuler</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Link
                href="/#programme"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] px-3 py-2 text-xs sm:text-sm font-medium text-white/95 underline underline-offset-4 transition-colors duration-150 hover:text-white md:border md:border-white/30 md:bg-white/10 md:px-5 md:no-underline md:hover:bg-white/20 active:scale-[0.98]"
              >
                Découvrir le programme
              </Link>
            </div>

            <div className="flex flex-col gap-0.5 pt-1.5 sm:pt-2.5 border-t border-white/15 max-w-md">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-white/90">
                <BootcampCountdown tone="dark" />
                <span aria-hidden="true" className="hidden sm:inline text-white/40">
                  ·
                </span>
                <p className="text-[11px] sm:text-xs text-white/80">
                  Candidatures jusqu&apos;au{" "}
                  <span className="font-medium text-white">
                    {siteConfig.dates.applicationDeadlineShortLabel}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
