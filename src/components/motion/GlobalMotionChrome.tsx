"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

export function GlobalMotionChrome() {
  const { isAdminRoute, isReduced } = useMotionPreferences();

  const [showBackToTop, setShowBackToTop] = useState(false);
  const rafRef = useRef(0);

  useEffect(() => {
    if (isAdminRoute) return;

    const updateScroll = () => {
      rafRef.current = 0;
      setShowBackToTop(window.scrollY > 600);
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

  if (isAdminRoute || !showBackToTop) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label="Retour en haut de la page"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: isReduced ? "auto" : "smooth",
        })
      }
      className="fixed bottom-6 right-4 md:right-6 z-40 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E5DFF0] bg-white text-[#2A1650] shadow-sm transition-colors hover:bg-[#F6F4FA] cursor-pointer"
    >
      <ArrowUp className="h-4 w-4 text-[#6F42B8]" aria-hidden="true" />
    </button>
  );
}
