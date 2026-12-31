"use client";

import React from "react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function ReducedMotionToggle() {
  const { userReduced, toggleUserReduced, isHydrated } = useMotionPreferences();

  return (
    <button
      type="button"
      onClick={toggleUserReduced}
      aria-pressed={isHydrated ? userReduced : false}
      className={cn(
        "inline-flex min-h-[44px] min-w-[44px] items-center bg-transparent px-1 py-2 text-[13px] font-normal underline-offset-4 transition-colors duration-150 hover:text-[#FEF3C7] hover:underline focus-visible:text-[#FEF3C7] focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer",
        userReduced ? "text-[#FEF3C7] font-semibold underline" : "text-white"
      )}
    >
      {userReduced ? "Animations réduites" : "Réduire animations"}
    </button>
  );
}
