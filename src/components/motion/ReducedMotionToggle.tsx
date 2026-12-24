"use client";

import React from "react";
import { PauseCircle } from "lucide-react";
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
        "inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-[10px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer",
        userReduced
          ? "border-[#E5C178]/60 bg-[#E5C178]/15 text-[#FDE68A]"
          : "border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:text-white"
      )}
    >
      <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {userReduced ? "Animations réduites : activé" : "Réduire les animations"}
      </span>
    </button>
  );
}
