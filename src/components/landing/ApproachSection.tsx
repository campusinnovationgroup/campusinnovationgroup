"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Compass,
  FlaskConical,
  Hammer,
  Rocket,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { m } from "framer-motion";
import { siteConfig } from "@/config/site";
import { motionConfig } from "@/config/motion";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { MOTION_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PIPELINE_STEPS = [
  {
    code: "Explore",
    icon: Compass,
    summary:
      "Qualifier un problème réel auprès des acteurs concernés et comprendre ses causes.",
  },
  {
    code: "Build",
    icon: Hammer,
    summary:
      "Structurer une équipe pluridisciplinaire et concevoir une première réponse concrète.",
  },
  {
    code: "Test",
    icon: FlaskConical,
    summary:
      "Confronter le prototype ou la maquette aux contraintes réelles et aux utilisateurs.",
  },
  {
    code: "Validate",
    icon: CheckCircle2,
    summary:
      "Mesurer l'utilité, ajuster le modèle et valider la faisabilité avec des experts.",
  },
  {
    code: "Deploy",
    icon: Rocket,
    summary:
      "Déployer la solution au sein de l'organisation partenaire ou sur le terrain.",
  },
  {
    code: "Venture",
    icon: TrendingUp,
    summary:
      "Accompagner la structuration en startup universitaire viable quand le potentiel existe.",
  },
] as const;

const SPARK_OFFSETS = [
  { x: -18, y: -22 },
  { x: 0, y: -28 },
  { x: 20, y: -22 },
  { x: 28, y: -6 },
  { x: 24, y: 12 },
  { x: 10, y: 24 },
  { x: -10, y: 24 },
  { x: -24, y: 12 },
  { x: -28, y: -6 },
  { x: 14, y: -12 },
  { x: -14, y: -12 },
  { x: 0, y: 16 },
] as const;

export function ApproachSection() {
  const { canHeavyAnimate, isReduced, isMobile, compactMobile } =
    useMotionPreferences();

  const sectionRef = useRef<HTMLElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const mobileListRef = useRef<HTMLOListElement>(null);
  const baseId = useId();

  const [desktopStep, setDesktopStep] = useState(5);
  const [desktopProgress, setDesktopProgress] = useState(0);
  const [pinnedActive, setPinnedActive] = useState(false);
  const [ventureBurst, setVentureBurst] = useState(false);
  const [activeMobileStep, setActiveMobileStep] = useState(0);
  const [mobileScrollRatio, setMobileScrollRatio] = useState(0.25);

  // Scène principale épinglée sur ordinateur (>= 1024px) via GSAP + ScrollTrigger en import dynamique
  useEffect(() => {
    if (!canHeavyAnimate || isReduced || isMobile) {
      return;
    }

    let reverted = false;
    let ctxRevert: (() => void) | undefined;

    const setupGsap = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (reverted || !pinContainerRef.current) return;

        gsap.registerPlugin(ScrollTrigger);

        const mm = gsap.matchMedia();
        mm.add(
          "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          () => {
            setPinnedActive(true);
            setDesktopStep(0);

            const st = ScrollTrigger.create({
              trigger: pinContainerRef.current,
              start: "top top+=84",
              end: "+=1100",
              pin: true,
              scrub: 0.45,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                setDesktopProgress(p);
                const idx = Math.min(5, Math.floor(p * 5.99));
                setDesktopStep(idx);
                setVentureBurst(p >= 0.9);
              },
            });

            return () => {
              st.kill();
            };
          }
        );

        ctxRevert = () => mm.revert();
      } catch {
        setPinnedActive(false);
        setDesktopStep(5);
      }
    };

    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(() => void setupGsap(), {
        timeout: 900,
      });
    } else {
      idleId = window.setTimeout(() => void setupGsap(), 200);
    }

    return () => {
      reverted = true;
      ctxRevert?.();
      if (typeof winWithIdle.cancelIdleCallback === "function" && idleId) {
        winWithIdle.cancelIdleCallback(idleId);
      } else if (idleId) {
        window.clearTimeout(idleId);
      }
    };
  }, [canHeavyAnimate, isReduced, isMobile]);

  // Suivi de tracé de ligne verticale au défilement sur mobile (< 768px)
  useEffect(() => {
    if (!compactMobile || !isMobile) return;

    let raf = 0;
    const updateMobileSpine = () => {
      raf = 0;
      const listEl = mobileListRef.current;
      if (!listEl) return;
      const rect = listEl.getBoundingClientRect();
      const vh = window.innerHeight || 844;
      const raw = (vh * 0.65 - rect.top) / Math.max(1, rect.height);
      setMobileScrollRatio(Math.max(0.15, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(updateMobileSpine);
    };

    updateMobileSpine();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [compactMobile, isMobile]);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "programme") {
        setActiveMobileStep(0);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  const effectivePinned = pinnedActive && canHeavyAnimate && !isReduced && !isMobile;
  const effectiveDesktopStep = effectivePinned ? desktopStep : 5;
  const lineScale = effectivePinned ? Math.max(0.08, desktopProgress) : 1;

  return (
    <section
      ref={sectionRef}
      id="programme"
      className="scroll-mt-20 overflow-x-clip bg-white py-6 md:py-22"
    >
      <div
        ref={pinContainerRef}
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Notre réponse
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Un mécanisme structuré, du terrain jusqu&apos;au déploiement.
          </h2>
          <p className="mt-2 text-xs sm:text-base text-[#6B6577]">
            La phase pilote se déploie sur un semestre à l&apos;ENEAM, à
            l&apos;initiative de{" "}
            <span className="font-medium text-[#2A1650]">
              {siteConfig.governance.coInitiators.join(" et ")}
            </span>
            , avant une 2e édition ouverte à d&apos;autres écoles pour tester des
            MVP et mobiliser des financements.
          </p>
        </MotionReveal>

        <div className="relative mt-5 md:mt-12">
          {/* Ligne horizontale progressive sur ordinateur (>= 1024px) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-5 left-6 right-6 h-[3px] rounded-full bg-[#EFEAF7]"
          >
            <div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#6F42B8] via-[#8257C5] to-[#B8862D]"
              style={{
                transform: `scaleX(${lineScale})`,
                transition: pinnedActive ? "none" : "transform 450ms ease",
              }}
            />

            {/* Marqueur personnage-flèche violet progressant jusqu'à Venture */}
            {pinnedActive && effectivePinned && (
              <div
                style={{
                  left: `${Math.min(100, Math.max(0, desktopProgress * 100))}%`,
                  transform: `translate(-50%, ${effectiveDesktopStep === 5 ? "-155%" : "-115%"})`,
                }}
                className="absolute top-0 flex flex-col items-center transition-transform duration-200"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6F42B8] text-white shadow-md">
                  <Sparkles className="h-3.5 w-3.5 text-[#E5C178]" />
                </span>
              </div>
            )}
          </div>

          {/* Ligne verticale progressive sur mobile (< 1024px) */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute bottom-4 left-[19px] top-4 w-[2px] rounded-full bg-[#EFEAF7]"
          >
            <div
              className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[#6F42B8] to-[#B8862D]"
              style={{
                transform: `scaleY(${isReduced ? 1 : mobileScrollRatio})`,
                transition: "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />
          </div>

          <ol
            ref={mobileListRef}
            className="relative grid gap-2 md:gap-5 md:grid-cols-2 lg:grid-cols-6"
          >
            {PIPELINE_STEPS.map((step, index) => {
              const Icon = step.icon;
              const isDesktopActive = !effectivePinned || index === effectiveDesktopStep;
              const isDesktopPast = effectivePinned && index < effectiveDesktopStep;
              const isDesktopUpcoming = effectivePinned && index > effectiveDesktopStep;
              const isMobileOpen = !compactMobile || activeMobileStep === index;
              const panelId = `${baseId}-step-${index}`;

              return (
                <li
                  key={step.code}
                  className={cn(
                    "relative min-w-0 pl-12 md:pl-0 rounded-[14px] md:border md:border-[#EFEAF7] md:bg-[#FBF9FE] md:p-5 lg:border-0 lg:bg-transparent lg:p-0 transition-opacity duration-300",
                    isDesktopUpcoming && "lg:opacity-50",
                    isDesktopPast && "lg:opacity-75",
                    isDesktopActive && "lg:opacity-100"
                  )}
                >
                  {/* Noeud numéroté vertical sur mobile */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "lg:hidden absolute left-0 top-1.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors duration-200",
                      isMobileOpen
                        ? "border-[#6F42B8] bg-[#6F42B8] text-white shadow-sm"
                        : "border-[#D6CBEB] bg-white text-[#6F42B8]"
                    )}
                  >
                    0{index + 1}
                  </span>

                  <h3 className="m-0">
                    {/* Déclencheur mobile exclusif (>= 44px) */}
                    <button
                      type="button"
                      aria-expanded={isMobileOpen}
                      aria-controls={panelId}
                      onClick={() => setActiveMobileStep(index)}
                      className={cn(
                        "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[12px] border px-3 py-2 text-left transition-colors duration-150 md:hidden cursor-pointer active:scale-[0.98]",
                        isMobileOpen
                          ? "border-[#6F42B8]/40 bg-[#F6F4FA]"
                          : "border-[#EFEAF7] bg-white hover:bg-[#FBF9FE]"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon
                          className="h-4 w-4 shrink-0 text-[#6F42B8]"
                          aria-hidden="true"
                        />
                        <span className="font-serif text-base font-semibold text-[#2A1650]">
                          {step.code}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "h-4 w-4 shrink-0 text-[#6F42B8] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          isMobileOpen && "rotate-180"
                        )}
                      />
                    </button>
                  </h3>

                  {/* En-tête tablette/desktop */}
                  <div className="hidden md:flex relative z-10 items-center gap-3 lg:flex-col lg:items-start">
                    <span
                      className={cn(
                        "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-transform duration-300",
                        isDesktopActive && effectivePinned
                          ? "scale-110 border-[#6F42B8] bg-[#6F42B8] text-white shadow-[0_6px_16px_-4px_rgba(111,66,184,0.45)]"
                          : isDesktopPast
                            ? "border-[#B8862D] bg-[#FFFBEB] text-[#78520E]"
                            : "border-[#6F42B8] bg-white text-[#6F42B8]"
                      )}
                    >
                      0{index + 1}

                      {/* Étincelles dorées SVG (<= 12 particules) à l'arrivée sur Venture */}
                      {index === 5 && ventureBurst && !isReduced && (
                        <svg
                          viewBox="-40 -40 80 80"
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-4 h-18 w-18 overflow-visible"
                        >
                          {SPARK_OFFSETS.slice(
                            0,
                            motionConfig.performance.maxBurstParticles
                          ).map((pt, sparkIdx) => (
                            <m.circle
                              key={sparkIdx}
                              cx="0"
                              cy="0"
                              r="2.4"
                              fill={sparkIdx % 2 === 0 ? "#D4A243" : "#8257C5"}
                              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                              animate={{
                                scale: [0, 1.15, 0],
                                x: pt.x,
                                y: pt.y,
                                opacity: [1, 1, 0],
                              }}
                              transition={{
                                duration: 0.75,
                                delay: sparkIdx * 0.02,
                                ease: MOTION_EASE.enter,
                              }}
                            />
                          ))}
                        </svg>
                      )}
                    </span>

                    <div className="flex items-center gap-2 lg:mt-3" aria-hidden="true">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-300",
                          isDesktopActive && effectivePinned
                            ? "scale-110 text-[#B8862D]"
                            : "text-[#6F42B8]"
                        )}
                      />
                      <span className="font-serif text-lg font-semibold text-[#2A1650]">
                        {step.code}
                      </span>
                    </div>
                  </div>

                  {/* Contenu description (replié exclusivement sur mobile < md, toujours visible sur >= md et sans JS) */}
                  <div
                    id={panelId}
                    data-open={isMobileOpen ? "true" : "false"}
                    className={cn(
                      "cig-collapsible-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      isMobileOpen
                        ? "grid-rows-[1fr]"
                        : "grid-rows-[0fr] md:grid-rows-[1fr]"
                    )}
                  >
                    <div
                      className={cn(
                        "cig-collapsible-inner overflow-hidden transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        isMobileOpen
                          ? "visible opacity-100 translate-y-0"
                          : "invisible opacity-0 -translate-y-1 md:visible md:opacity-100 md:translate-y-0"
                      )}
                    >
                      <p className="pt-2 pb-1 text-sm leading-relaxed text-[#6B6577] md:pt-2.5">
                        {step.summary}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <MotionReveal
          delay={0.08}
          className="mt-5 md:mt-12 rounded-[14px] border border-[#E5DFF0] bg-[#F6F4FA] px-4 py-2.5 md:px-6 md:py-4 text-center"
        >
          <p className="text-sm sm:text-base font-medium text-[#2A1650]">
            Un problème réel d&apos;abord, pas un simple concours d&apos;idées.
          </p>
        </MotionReveal>
      </div>
    </section>
  );
}
