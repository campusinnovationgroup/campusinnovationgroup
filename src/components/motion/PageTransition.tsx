"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { effectiveMode, isAdminRoute } = useMotionPreferences();
  const prevPathRef = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isRouteChange =
      prevPathRef.current !== null && prevPathRef.current !== pathname;
    prevPathRef.current = pathname;

    if (!isRouteChange) return;

    const el = containerRef.current;
    if (el && !isAdminRoute && effectiveMode === "full") {
      el.classList.remove("cig-page-enter");
      // Réamorce proprement l'animation CSS uniquement lors d'une navigation client
      void el.offsetWidth;
      el.classList.add("cig-page-enter");
    }

    // Accessibilité : replace le focus sur le contenu principal après chaque changement de page
    const target = document.getElementById("contenu-principal");
    if (target) {
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
      }
      target.focus({ preventScroll: true });
    }
  }, [pathname, isAdminRoute, effectiveMode]);

  return (
    <div ref={containerRef} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}