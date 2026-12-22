"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { LenisSmoothScroll } from "@/components/motion/LenisSmoothScroll";
import { SplashIntro } from "@/components/motion/SplashIntro";
import { cn } from "@/lib/utils";

export function GlobalMotionChrome() {
  const pathname = usePathname() || "/";
  const { isAdminRoute, isReduced, effectiveMode, compactMobile } =
    useMotionPreferences();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showMobileStickyCta, setShowMobileStickyCta] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const rafRef = useRef(0);

  const inApplySection = pathname.startsWith("/postuler");

  // Met en pause les animations CSS lorsque l'onglet est masqué
  useEffect(() => {
    const syncVisibility = () => {
      if (document.visibilityState === "hidden") {
        document.documentElement.classList.add("cig-doc-hidden");
      } else {
        document.documentElement.classList.remove("cig-doc-hidden");
      }
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      document.documentElement.classList.remove("cig-doc-hidden");
    };
  }, []);

  // Détection de l'ouverture du clavier virtuel mobile pour masquer la barre fixe
  useEffect(() => {
    if (isAdminRoute) return;

    const checkKeyboard = () => {
      const vv = window.visualViewport;
      const viewportCompressed =
        typeof vv !== "undefined" &&
        vv !== null &&
        vv.height < window.innerHeight * 0.78;
      const activeTag = document.activeElement?.tagName ?? "";
      const fieldFocused =
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        activeTag === "SELECT";
      setKeyboardOpen(viewportCompressed || fieldFocused);
    };

    const vv = window.visualViewport;
    const raf = window.requestAnimationFrame(checkKeyboard);
    vv?.addEventListener("resize", checkKeyboard);
    document.addEventListener("focusin", checkKeyboard);
    document.addEventListener("focusout", checkKeyboard);
    return () => {
      window.cancelAnimationFrame(raf);
      vv?.removeEventListener("resize", checkKeyboard);
      document.removeEventListener("focusin", checkKeyboard);
      document.removeEventListener("focusout", checkKeyboard);
    };
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;

    const updateScroll = () => {
      rafRef.current = 0;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.max(0, Math.min(1, scrollTop / docHeight)) : 0;

      setScrollProgress(progress);
      setShowBackToTop(scrollTop > 600);
      setShowMobileStickyCta(scrollTop > 380);
    };

    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return null;
  }

  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - scrollProgress);
  const mobileBarVisible = showMobileStickyCta && !keyboardOpen;

  return (
    <>
      <LenisSmoothScroll />
      <SplashIntro />

      {/* Barre fine de progression de lecture (3 px, violet, animée uniquement par scaleX) */}
      {effectiveMode !== "off" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-[#6F42B8]"
          style={{
            transform: `scaleX(${scrollProgress})`,
          }}
        />
      )}

      {/* Bouton Retour en haut avec anneau SVG de progression */}
      {showBackToTop && (
        <button
          type="button"
          aria-label="Retour en haut de la page"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: isReduced ? "auto" : "smooth",
            })
          }
          className={cn(
            "fixed right-4 z-40 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white text-[#2A1650] shadow-[0_8px_24px_-6px_rgba(42,22,80,0.28)] border border-[#E5DFF0] transition-transform duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer",
            compactMobile && !inApplySection && mobileBarVisible
              ? "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 md:right-6"
              : "bottom-6 md:right-6"
          )}
        >
          <svg
            viewBox="0 0 40 40"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              stroke="#EFEAF7"
              strokeWidth="2.5"
            />
            <circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              stroke="#6F42B8"
              strokeWidth="2.5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <ArrowUp className="relative h-4 w-4 text-[#6F42B8]" aria-hidden="true" />
        </button>
      )}

      {/* Barre d'action mobile fixe (56 px + zone sûre iOS), masquée dans /postuler et quand le clavier est ouvert */}
      {compactMobile && !inApplySection && (
        <div
          id="mobile-sticky-apply"
          aria-hidden={!mobileBarVisible}
          className={cn(
            "fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DFF0] bg-white/95 px-4 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-sm transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden",
            mobileBarVisible
              ? "translate-y-0 opacity-100 visible"
              : "translate-y-full opacity-0 invisible pointer-events-none"
          )}
        >
          <Link
            href="/postuler"
            tabIndex={mobileBarVisible ? 0 : -1}
            className="flex h-11 min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#6F42B8] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#5E35A2] active:scale-[0.98]"
          >
            <span>Postuler</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      )}
    </>
  );
}
