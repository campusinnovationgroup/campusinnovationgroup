"use client";

import { useEffect } from "react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

export function LenisSmoothScroll() {
  const { canHeavyAnimate, isAdminRoute } = useMotionPreferences();

  useEffect(() => {
    if (!canHeavyAnimate || isAdminRoute) return;

    let destroyed = false;
    let rafId = 0;
    let lenisInstance: {
      raf: (time: number) => void;
      destroy: () => void;
      stop: () => void;
      start: () => void;
    } | null = null;
    let cleanupListeners: (() => void) | undefined;

    const init = async () => {
      try {
        const [{ default: Lenis }] = await Promise.all([import("lenis")]);
        if (destroyed) return;

        const lenis = new Lenis({
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisInstance = lenis;

        const tick = (time: number) => {
          if (destroyed) return;
          if (document.visibilityState === "visible") {
            lenis.raf(time);
          }
          rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);

        const onVisibilityChange = () => {
          if (document.visibilityState === "hidden") {
            lenis.stop();
          } else {
            lenis.start();
          }
        };

        document.addEventListener("visibilitychange", onVisibilityChange);
        cleanupListeners = () => {
          document.removeEventListener("visibilitychange", onVisibilityChange);
        };
      } catch {
        // Repli silencieux sur le défilement natif
      }
    };

    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId = 0;
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(() => void init(), { timeout: 1200 });
    } else {
      idleId = window.setTimeout(() => void init(), 250);
    }

    return () => {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      cleanupListeners?.();
      lenisInstance?.destroy();
      if (typeof winWithIdle.cancelIdleCallback === "function" && idleId) {
        winWithIdle.cancelIdleCallback(idleId);
      } else if (idleId) {
        window.clearTimeout(idleId);
      }
    };
  }, [canHeavyAnimate, isAdminRoute]);

  return null;
}
