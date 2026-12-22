"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarDays } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { BootcampCountdown } from "@/components/landing/BootcampCountdown";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { MOTION_DISTANCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function HeroSection() {
  const { effectiveMode, isReduced, isMobile, isTouchDevice, compactMobile } =
    useMotionPreferences();

  const containerRef = useRef<HTMLElement>(null);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [cursorHalo, setCursorHalo] = useState({ x: 50, y: 35, active: false });
  const rafMoveRef = useRef(0);

  const subtitle = siteConfig.hero.subtitleTemplate.replace(
    "{dates}",
    siteConfig.dates.bootcampDatesShortLabel
  );
  const words = siteConfig.hero.title.split(" ");

  const desktopPointerEffects =
    effectiveMode === "full" && !isMobile && !isTouchDevice;

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!desktopPointerEffects || !containerRef.current) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (rafMoveRef.current) return;

    rafMoveRef.current = window.requestAnimationFrame(() => {
      rafMoveRef.current = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width;
      const ny = (clientY - rect.top) / rect.height;
      const maxP = MOTION_DISTANCE.parallaxMax;
      setPointerOffset({
        x: (nx - 0.5) * 2 * maxP,
        y: (ny - 0.5) * 2 * maxP,
      });
      setCursorHalo({
        x: Math.round(nx * 100),
        y: Math.round(ny * 100),
        active: true,
      });
    });
  };

  const handlePointerLeave = () => {
    setCursorHalo((prev) => ({ ...prev, active: false }));
    setPointerOffset({ x: 0, y: 0 });
  };

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative overflow-x-clip bg-white pt-18 pb-6 sm:pt-32 sm:pb-16 lg:pb-22",
        !compactMobile && "pt-28 pb-16"
      )}
    >
      {/* Formes géométriques SVG très douces (masquées sur mobile compact) et lueur curseur ordinateur */}
      <ViewportPause className="pointer-events-none absolute inset-0 hidden md:block overflow-hidden">
        {(paused) => (
          <>
            <svg
              viewBox="0 0 800 500"
              fill="none"
              aria-hidden="true"
              className="absolute right-[-8%] top-[-4%] h-[520px] w-[760px] opacity-60"
            >
              <circle
                cx="560"
                cy="180"
                r="175"
                fill="url(#cig-hero-radial)"
                className={cn(!paused && effectiveMode === "full" && "cig-ambient-a")}
              />
              <circle
                cx="420"
                cy="340"
                r="110"
                stroke="#8257C5"
                strokeOpacity="0.14"
                strokeWidth="1.5"
                className={cn(!paused && effectiveMode === "full" && "cig-ambient-b")}
              />
              <path
                d="M650 70L680 120H620L650 70Z"
                stroke="#B8862D"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                className={cn(!paused && effectiveMode === "full" && "cig-ambient-b")}
              />
              <defs>
                <radialGradient id="cig-hero-radial" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(560 180) rotate(90) scale(175)">
                  <stop stopColor="#8257C5" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#8257C5" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>

            {desktopPointerEffects && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: cursorHalo.active ? 0.85 : 0,
                  background: `radial-gradient(380px circle at ${cursorHalo.x}% ${cursorHalo.y}%, rgba(130, 87, 197, 0.08), transparent 72%)`,
                }}
              />
            )}
          </>
        )}
      </ViewportPause>

      <div className="relative mx-auto grid max-w-6xl items-center gap-8 sm:gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="min-w-0 lg:col-span-7 space-y-4 sm:space-y-6">
          <p className="cig-hero-eyebrow text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            {siteConfig.hero.eyebrow}
          </p>

          <h1 className="font-serif text-[clamp(1.68rem,3.6vw+0.8rem,2.85rem)] font-semibold leading-[1.15] text-[#2A1650]">
            {words.map((word, idx) => (
              <React.Fragment key={`${word}-${idx}`}>
                <span className="inline-block overflow-hidden align-bottom py-[0.04em]">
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

          <p className="max-w-[70ch] text-sm sm:text-lg leading-snug sm:leading-relaxed text-[#6B6577]">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5 pt-1">
            <Button asChild size="lg">
              <Link href="/postuler">
                <span>Postuler au bootcamp</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </Button>

            {/* Sur mobile compact : lien texte accessible >= 44px ; sur tablette/ordinateur : bouton secondaire */}
            <Link
              href="/#programme"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#6F42B8] underline underline-offset-4 transition-colors duration-150 hover:text-[#2A1650] active:scale-[0.98] md:h-12 md:border md:border-[#6F42B8] md:px-6 md:text-base md:no-underline md:hover:bg-[#F6F4FA]"
            >
              <span>Découvrir le programme</span>
            </Link>
          </div>

          <div className="flex flex-col gap-1 pt-2 border-t border-[#EFEAF7] max-w-xl">
            <div className="flex items-center gap-2 text-[#2A1650]">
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

        {/* Emblème animé à droite (masqué sur mobile < 768px pour tenir le budget de hauteur) */}
        <div
          className={cn(
            "min-w-0 lg:col-span-5 items-center justify-center",
            compactMobile ? "hidden md:flex" : "flex"
          )}
        >
          <ViewportPause>
            {(paused) => (
              <div
                style={
                  desktopPointerEffects
                    ? {
                        transform: `translate3d(${pointerOffset.x.toFixed(1)}px, ${pointerOffset.y.toFixed(1)}px, 0)`,
                        transition: "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)",
                      }
                    : undefined
                }
                className="relative flex w-full max-w-[300px] lg:max-w-[320px] aspect-square items-center justify-center rounded-[28px] border border-[#E6DDF5] bg-gradient-to-br from-[#F6F4FA] via-white to-[#EFE9F9] p-8 sm:p-10 shadow-[0_18px_48px_-18px_rgba(111,66,184,0.2)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-5 rounded-[20px] border border-[#B8862D]/20"
                />
                <svg
                  viewBox="0 0 100 100"
                  fill="none"
                  className="relative h-[64%] w-[64%] shrink-0"
                  aria-hidden="true"
                >
                  {/* Tracé animé du « C » CIG */}
                  <path
                    d="M78.3 30.8A33.5 33.5 0 1 0 78.3 69.2"
                    stroke="#6F42B8"
                    strokeWidth="16"
                    strokeLinecap="round"
                    pathLength={100}
                    className={cn(!isReduced && "cig-draw-c")}
                  />

                  {/* Personnage-flèche ascendant en cycle de 6 s */}
                  <g
                    className={cn(
                      !paused && effectiveMode === "full" && "cig-emblem-arrow"
                    )}
                  >
                    <path
                      d="M46 72V55.2L33 53.5L50 38.5L67 53.5L54 55.2V72H46Z"
                      fill="#B8862D"
                    />
                    <circle cx="50" cy="31.5" r="5.2" fill="#B8862D" />
                  </g>

                  {/* Étincelle dorée au sommet */}
                  <path
                    d="M50 13L51.8 18.2L57 20L51.8 21.8L50 27L48.2 21.8L43 20L48.2 18.2L50 13Z"
                    fill="#D4A243"
                    className={cn(
                      !paused && effectiveMode === "full" && "cig-emblem-sparkle"
                    )}
                  />
                </svg>
              </div>
            )}
          </ViewportPause>
        </div>
      </div>

      {/* Indicateur de défilement */}
      <div className="mt-4 hidden md:flex justify-center">
        <a
          href="#programme"
          aria-label="Défiler vers la section Notre réponse"
          className="cig-scroll-cue inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white/80 text-[#6F42B8] shadow-sm hover:border-[#6F42B8] hover:bg-[#F6F4FA]"
        >
          <ArrowDown className="h-4.5 w-4.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
