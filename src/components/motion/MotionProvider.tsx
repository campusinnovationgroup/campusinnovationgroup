"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { LazyMotion, MotionConfig } from "framer-motion";
import { motionConfig, type MotionMode } from "@/config/motion";
import { hasConstrainedDevice } from "@/lib/motion";

const STORAGE_KEY = "cig_reduced_motion";

const loadMotionFeatures = () =>
  new Promise<typeof import("@/lib/motion-features").default>((resolve) => {
    const load = () => {
      void import("@/lib/motion-features").then((mod) => resolve(mod.default));
    };
    if (typeof window === "undefined") {
      load();
      return;
    }
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof winWithIdle.requestIdleCallback === "function") {
      winWithIdle.requestIdleCallback(load, { timeout: 900 });
    } else {
      window.setTimeout(load, 180);
    }
  });

interface MotionContextValue {
  effectiveMode: MotionMode;
  isReduced: boolean;
  userReduced: boolean;
  setUserReduced: (reduced: boolean) => void;
  toggleUserReduced: () => void;
  isMobile: boolean;
  isTouchDevice: boolean;
  lowFps: boolean;
  canHeavyAnimate: boolean;
  compactMobile: boolean;
  isAdminRoute: boolean;
  isHydrated: boolean;
}

const MotionContext = createContext<MotionContextValue>({
  effectiveMode: motionConfig.mode,
  isReduced: false,
  userReduced: false,
  setUserReduced: () => {},
  toggleUserReduced: () => {},
  isMobile: false,
  isTouchDevice: false,
  lowFps: false,
  canHeavyAnimate: false,
  compactMobile: motionConfig.compactMobile,
  isAdminRoute: false,
  isHydrated: false,
});

export function useMotionPreferences(): MotionContextValue {
  return useContext(MotionContext);
}

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdminRoute = pathname.startsWith("/admin");

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrated,
    getServerHydrated
  );
  const [userReduced, setUserReducedState] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
  const [constrainedDevice, setConstrainedDevice] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [lowFps, setLowFps] = useState(false);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia(
      `(max-width: ${motionConfig.mobileBreakpointPx}px)`
    );
    const mqCoarse = window.matchMedia("(pointer: coarse)");

    const updateAll = () => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY) === "1") {
          setUserReducedState(true);
        }
      } catch {
        // Stockage local indisponible
      }
      setConstrainedDevice(hasConstrainedDevice());
      setSystemReduced(mqReduced.matches);
      setIsMobile(mqMobile.matches);
      setIsTouchDevice(mqCoarse.matches || navigator.maxTouchPoints > 0);
    };

    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(updateAll, { timeout: 220 });
    } else {
      idleId = window.setTimeout(updateAll, 50);
    }
    mqReduced.addEventListener("change", updateAll);
    mqMobile.addEventListener("change", updateAll);
    mqCoarse.addEventListener("change", updateAll);

    return () => {
      if (typeof winWithIdle.cancelIdleCallback === "function" && idleId) {
        winWithIdle.cancelIdleCallback(idleId);
      } else if (idleId) {
        window.clearTimeout(idleId);
      }
      mqReduced.removeEventListener("change", updateAll);
      mqMobile.removeEventListener("change", updateAll);
      mqCoarse.removeEventListener("change", updateAll);
    };
  }, []);

  // Surveillance légère des FPS (< 40 fps pendant 2 s consécutives -> dégradation progressive)
  useEffect(() => {
    if (
      !isHydrated ||
      isAdminRoute ||
      motionConfig.mode !== "full" ||
      systemReduced ||
      userReduced ||
      constrainedDevice
    ) {
      return;
    }

    let rafId = 0;
    let frameCount = 0;
    let windowStart = performance.now();
    let consecutiveLowSec = 0;
    let active = true;

    const tick = (now: number) => {
      if (!active || document.visibilityState !== "visible") return;
      frameCount += 1;
      const elapsed = now - windowStart;

      if (elapsed >= 1000) {
        const fps = (frameCount * 1000) / elapsed;
        if (fps < motionConfig.performance.minFpsThreshold) {
          consecutiveLowSec += 1;
          if (consecutiveLowSec >= 2) {
            setLowFps(true);
            return;
          }
        } else {
          consecutiveLowSec = 0;
        }
        frameCount = 0;
        windowStart = now;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startWatch = () => {
      if (!active || document.visibilityState !== "visible") return;
      frameCount = 0;
      windowStart = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopWatch = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    };

    // Démarre après le premier affichage en temps libre afin de ne pas bloquer l'hydratation
    let idleId = 0;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(startWatch, { timeout: 1500 });
    } else {
      idleId = window.setTimeout(startWatch, 800);
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        startWatch();
      } else {
        stopWatch();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      stopWatch();
      document.removeEventListener("visibilitychange", onVisibility);
      if (typeof winWithIdle.cancelIdleCallback === "function" && idleId) {
        winWithIdle.cancelIdleCallback(idleId);
      } else if (idleId) {
        window.clearTimeout(idleId);
      }
    };
  }, [isHydrated, isAdminRoute, systemReduced, userReduced, constrainedDevice]);

  const setUserReduced = useCallback((reduced: boolean) => {
    setUserReducedState(reduced);
    try {
      window.localStorage.setItem(STORAGE_KEY, reduced ? "1" : "0");
    } catch {
      // Ignore si stockage bloqué
    }
  }, []);

  const toggleUserReduced = useCallback(() => {
    setUserReducedState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const effectiveMode: MotionMode = useMemo(() => {
    if (isAdminRoute || motionConfig.mode === "off") return "off";
    if (
      motionConfig.mode === "reduced" ||
      systemReduced ||
      userReduced ||
      constrainedDevice
    ) {
      return "reduced";
    }
    return "full";
  }, [isAdminRoute, systemReduced, userReduced, constrainedDevice]);

  const isReduced = effectiveMode !== "full";
  const canHeavyAnimate =
    effectiveMode === "full" && !isMobile && !isTouchDevice && !lowFps;

  // Synchronise l'attribut racine pour permettre au CSS d'appliquer immédiatement le mode réduit
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.cigMotion = effectiveMode;
    if (userReduced || systemReduced || motionConfig.mode !== "full") {
      root.dataset.cigReduced = "true";
    } else {
      delete root.dataset.cigReduced;
    }
  }, [effectiveMode, userReduced, systemReduced]);

  const value = useMemo<MotionContextValue>(
    () => ({
      effectiveMode,
      isReduced,
      userReduced,
      setUserReduced,
      toggleUserReduced,
      isMobile,
      isTouchDevice,
      lowFps,
      canHeavyAnimate,
      compactMobile: motionConfig.compactMobile,
      isAdminRoute,
      isHydrated,
    }),
    [
      effectiveMode,
      isReduced,
      userReduced,
      setUserReduced,
      toggleUserReduced,
      isMobile,
      isTouchDevice,
      lowFps,
      canHeavyAnimate,
      isAdminRoute,
      isHydrated,
    ]
  );

  // Sur /admin ou mode désactivé : aucune couche Motion décorative
  if (isAdminRoute) {
    return (
      <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
    );
  }

  return (
    <MotionContext.Provider value={value}>
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion={isReduced ? "always" : "user"}>
          {children}
        </MotionConfig>
      </LazyMotion>
    </MotionContext.Provider>
  );
}
