"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageTransition } from "@/components/motion/PageTransition";
import { AnchorAutoExpander } from "@/components/motion/AnchorAutoExpander";

const DynamicGlobalMotionChrome = dynamic(
  () =>
    import("@/components/motion/GlobalMotionChrome").then(
      (mod) => mod.GlobalMotionChrome
    ),
  { ssr: false }
);

export function AppMotionShell({ children }: { children: React.ReactNode }) {
  const [chromeReady, setChromeReady] = useState(false);

  useEffect(() => {
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const activate = () => setChromeReady(true);

    if (typeof winWithIdle.requestIdleCallback === "function") {
      const id = winWithIdle.requestIdleCallback(activate, { timeout: 600 });
      return () => winWithIdle.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(activate, 120);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <MotionProvider>
      <AnchorAutoExpander />
      <PageTransition>{children}</PageTransition>
      {chromeReady ? <DynamicGlobalMotionChrome /> : null}
    </MotionProvider>
  );
}
