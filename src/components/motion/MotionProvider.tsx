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
import { motionConfig, type MotionMode } from "@/config/motion";
import { hasConstrainedDevice, resolveAutoMotionMode } from "@/lib/motion";

const STORAGE_KEY = "cig_reduced_motion";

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

/**
 * Fournisseur léger d'état d'accessibilité et responsive :
 * gère prefers-reduced-motion, le bouton utilisateur « Réduire les animations »
 * et les points de rupture mobiles, sans aucune bibliothèque lourde.
 */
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
  const [isConstrained, setIsConstrained] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia(
      `(max-width: ${motionConfig.mobileBreakpointPx}px)`
    );
    const mqCoarse = window.matchMedia("(pointer: coarse)");

    const sync = () => {
      try {
        setUserReducedState(window.localStorage.getItem(STORAGE_KEY) === "1");
      } catch {
        // Stockage local indisponible
      }
      setSystemReduced(mqReduced.matches);
      setIsConstrained(hasConstrainedDevice());
      setIsMobile(mqMobile.matches);
      setIsTouchDevice(mqCoarse.matches || navigator.maxTouchPoints > 0);
    };

    const raf = window.requestAnimationFrame(sync);
    mqReduced.addEventListener("change", sync);
    mqMobile.addEventListener("change", sync);
    mqCoarse.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(raf);
      mqReduced.removeEventListener("change", sync);
      mqMobile.removeEventListener("change", sync);
      mqCoarse.removeEventListener("change", sync);
    };
  }, []);

  const isReduced =
    isAdminRoute ||
    motionConfig.mode === "off" ||
    motionConfig.mode === "reduced" ||
    systemReduced ||
    userReduced;

  const autoMode = resolveAutoMotionMode(false, isConstrained);

  const effectiveMode: MotionMode =
    motionConfig.mode === "off"
      ? "off"
      : isReduced
        ? "reduced"
        : motionConfig.mode === "lite"
          ? "lite"
          : autoMode;

  useEffect(() => {
    const root = document.documentElement;
    if (isReduced) {
      root.dataset.cigReduced = "true";
    } else {
      delete root.dataset.cigReduced;
    }
    if (userReduced) {
      root.dataset.cigUserReduced = "true";
    } else {
      delete root.dataset.cigUserReduced;
    }
    root.dataset.cigMotion = effectiveMode;
    root.dataset.motion = effectiveMode;
  }, [isReduced, userReduced, effectiveMode]);

  const setUserReduced = useCallback((reduced: boolean) => {
    setUserReducedState(reduced);
    try {
      window.localStorage.setItem(STORAGE_KEY, reduced ? "1" : "0");
    } catch {
      // Ignore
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

  const value = useMemo<MotionContextValue>(
    () => ({
      effectiveMode,
      isReduced,
      userReduced,
      setUserReduced,
      toggleUserReduced,
      isMobile,
      isTouchDevice,
      lowFps: false,
      canHeavyAnimate: false,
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
      isAdminRoute,
      isHydrated,
    ]
  );

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}
