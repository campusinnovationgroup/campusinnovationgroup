"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function GlobalMotionChrome() {
  const pathname = usePathname() || "/";
  const { isAdminRoute, isReduced, compactMobile } = useMotionPreferences();

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showMobileStickyCta, setShowMobileStickyCta] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const rafRef = useRef(0);

  const inApplySection = pathname.startsWith("/postuler");

  // Détection de l'ouverture du clavier mobile pour masquer la barre fixe en bas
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
      setShowBackToTop(scrollTop > 600);
      setShowMobileStickyCta(scrollTop > 420);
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

  const mobileBarVisible = showMobileStickyCta && !keyboardOpen;

  return (
    <>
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
            "fixed right-4 z-40 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] shadow-sm transition-colors hover:bg-[#F6F4FA] cursor-pointer",
            compactMobile && !inApplySection && mobileBarVisible
              ? "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 md:right-6"
              : "bottom-6 md:right-6"
          )}
        >
          <ArrowUp className="h-4 w-4 text-[#6F42B8]" aria-hidden="true" />
        </button>
      )}

      {/* Barre d'action mobile fixe (56 px + zone sûre iOS), masquée dans /postuler et quand le clavier est ouvert */}
      {compactMobile && !inApplySection && (
        <div
          id="mobile-sticky-apply"
          aria-hidden={!mobileBarVisible}
          className={cn(
            "fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DFF0] bg-white/95 px-4 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-sm transition-opacity duration-150 md:hidden",
            mobileBarVisible
              ? "opacity-100 visible"
              : "opacity-0 invisible pointer-events-none"
          )}
        >
          <Link
            href="/postuler"
            tabIndex={mobileBarVisible ? 0 : -1}
            className="flex h-11 min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#6F42B8] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#5E35A2]"
          >
            <span>Postuler</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      )}
    </>
  );
}
