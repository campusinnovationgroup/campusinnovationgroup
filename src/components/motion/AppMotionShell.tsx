"use client";

import React from "react";
import { AnchorAutoExpander } from "@/components/motion/AnchorAutoExpander";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageTransition } from "@/components/motion/PageTransition";
import { GlobalMotionChrome } from "@/components/motion/GlobalMotionChrome";

export function AppMotionShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <AnchorAutoExpander />
      <PageTransition>{children}</PageTransition>
      <GlobalMotionChrome />
    </MotionProvider>
  );
}
