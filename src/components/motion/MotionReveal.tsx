"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type RevealVariantName =
  | "fadeUp"
  | "fadeIn"
  | "scaleIn"
  | "maskReveal"
  | "tiltReset"
  | "puzzle"
  | "growX"
  | "circleReveal"
  | "blurReveal";

interface MotionRevealProps {
  children?: React.ReactNode;
  className?: string;
  variant?: RevealVariantName;
  delay?: number;
  rotateDeg?: number;
  offsetX?: number;
  offsetY?: number;
  as?: "div" | "article" | "li" | "span";
  "aria-hidden"?: boolean | "true" | "false";
}

function getRevealCssVars(
  variant: RevealVariantName,
  delay: number,
  rotateDeg: number,
  offsetX: number,
  offsetY: number
): React.CSSProperties {
  const vars: Record<string, string> = {
    "--mr-delay": `${Math.round(delay * 1000)}ms`,
    "--mr-x": "0px",
    "--mr-y": "28px",
    "--mr-rot": "0deg",
    "--mr-scale": "1",
    "--mr-dur": "480ms",
  };

  if (variant === "fadeIn") {
    vars["--mr-y"] = "0px";
  } else if (variant === "scaleIn") {
    vars["--mr-y"] = "12px";
    vars["--mr-scale"] = "0.95";
  } else if (variant === "maskReveal") {
    vars["--mr-y"] = "20px";
    vars["--mr-dur"] = "560ms";
    vars["--mr-clip-from"] = "inset(0 0 100% 0)";
    vars["--mr-clip-to"] = "inset(0 0 0% 0)";
  } else if (variant === "tiltReset") {
    vars["--mr-y"] = "28px";
    vars["--mr-rot"] = `${rotateDeg}deg`;
    vars["--mr-dur"] = "540ms";
  } else if (variant === "puzzle") {
    vars["--mr-x"] = `${offsetX}px`;
    vars["--mr-y"] = `${offsetY}px`;
    vars["--mr-dur"] = "540ms";
  } else if (variant === "growX") {
    vars["--mr-y"] = "0px";
    vars["--mr-sx"] = "0";
    vars["--mr-dur"] = "650ms";
  } else if (variant === "circleReveal") {
    vars["--mr-y"] = "0px";
    vars["--mr-dur"] = "600ms";
    vars["--mr-clip-from"] = "circle(0% at 50% 50%)";
    vars["--mr-clip-to"] = "circle(75% at 50% 50%)";
  } else if (variant === "blurReveal") {
    vars["--mr-y"] = "12px";
    vars["--mr-dur"] = "560ms";
    vars["--mr-filter-from"] = "blur(6px)";
    vars["--mr-filter-to"] = "blur(0px)";
  }

  return vars as React.CSSProperties;
}

export function MotionReveal({
  children,
  className,
  variant = "fadeUp",
  delay = 0,
  rotateDeg = 0,
  offsetX = 0,
  offsetY = 0,
  as = "div",
  "aria-hidden": ariaHidden,
}: MotionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const root = document.documentElement;
    if (
      root.dataset.cigReduced === "true" ||
      root.dataset.cigMotion === "off" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    let observer: IntersectionObserver | undefined;
    const onEnd = () => {
      el.style.willChange = "auto";
    };

    const initObserver = () => {
      const rect = el.getBoundingClientRect();
      // Ne masque jamais un élément déjà visible au premier affichage (SSR / au-dessus de la ligne de flottaison)
      if (rect.top < window.innerHeight * 0.92) {
        return;
      }

      el.dataset.mr = "hidden";
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top < window.innerHeight
            ) {
              el.style.willChange = "transform, opacity";
              el.addEventListener("transitionend", onEnd, { once: true });
              el.dataset.mr = "shown";
              observer?.disconnect();
              break;
            }
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(el);
    };

    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(initObserver, { timeout: 350 });
    } else {
      idleId = window.setTimeout(initObserver, 80);
    }

    return () => {
      observer?.disconnect();
      el.removeEventListener("transitionend", onEnd);
      if (typeof winWithIdle.cancelIdleCallback === "function" && idleId) {
        winWithIdle.cancelIdleCallback(idleId);
      } else if (idleId) {
        window.clearTimeout(idleId);
      }
    };
  }, []);

  const vars = getRevealCssVars(variant, delay, rotateDeg, offsetX, offsetY);
  const classes = cn("cig-mr", className);

  if (as === "article") {
    return (
      <article
        ref={ref as unknown as React.RefObject<HTMLElement>}
        style={vars}
        className={classes}
      >
        {children}
      </article>
    );
  }

  if (as === "li") {
    return (
      <li
        ref={ref as unknown as React.RefObject<HTMLLIElement>}
        style={vars}
        className={classes}
      >
        {children}
      </li>
    );
  }

  if (as === "span") {
    return (
      <span
        ref={ref as unknown as React.RefObject<HTMLSpanElement>}
        style={vars}
        aria-hidden={ariaHidden}
        className={classes}
      >
        {children}
      </span>
    );
  }

  return (
    <div ref={ref} style={vars} aria-hidden={ariaHidden} className={classes}>
      {children}
    </div>
  );
}