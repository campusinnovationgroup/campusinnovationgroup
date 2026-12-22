"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { m, AnimatePresence } from "framer-motion";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_EASE } from "@/lib/motion";

const INTRO_SESSION_KEY = "cig_intro_seen_v1";

export function SplashIntro() {
  const pathname = usePathname();
  const { effectiveMode, isHydrated } = useMotionPreferences();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isHydrated || pathname !== "/" || effectiveMode !== "full") return;

    const params = new URLSearchParams(window.location.search);
    const forcePreview = params.get("intro") === "1";

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      alreadySeen = true;
    }

    if (alreadySeen && !forcePreview) return;

    const elapsed = performance.now();
    // Si le chargement est déjà rapide (< 320ms) ou déjà tardif (> 1050ms), on saute pour ne jamais bloquer la lecture
    if (!forcePreview && (elapsed < 320 || elapsed > 1050)) {
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {
        // Ignore
      }
      return;
    }

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore
    }

    const remainingMs = forcePreview ? 1050 : Math.min(1050, Math.max(680, 1150 - elapsed));
    const showTimer = window.setTimeout(() => setVisible(true), 0);
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, remainingMs);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVisible(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isHydrated, pathname, effectiveMode]);

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          role="dialog"
          aria-label="Animation d'accueil Campus Innovation Group"
          initial={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.42, ease: MOTION_EASE.enter },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#2A1650] px-6 text-white"
        >
          <div className="relative flex flex-col items-center gap-5">
            <svg
              viewBox="0 0 100 100"
              fill="none"
              className="h-24 w-24"
              aria-hidden="true"
            >
              <m.path
                d="M78 30A34 34 0 1 0 78 70"
                stroke="#FFFFFF"
                strokeWidth="12"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.5 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.52, ease: MOTION_EASE.enter }}
              />
              <m.g
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.42, delay: 0.25, ease: MOTION_EASE.enter }}
              >
                <path
                  d="M46 72V55.2L33 53.5L50 38.5L67 53.5L54 55.2V72H46Z"
                  fill="#E5C178"
                />
                <circle cx="50" cy="31.5" r="5.2" fill="#E5C178" />
              </m.g>
            </svg>

            <m.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.32, ease: MOTION_EASE.enter }}
              className="font-serif text-xs font-semibold uppercase tracking-[0.24em] text-[#E5C178]"
            >
              CAMPUS INNOVATION GROUP
            </m.p>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="mt-10 inline-flex min-h-[44px] items-center rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            Passer l&apos;intro
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
