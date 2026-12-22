"use client";

import React, { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

interface ShowMoreProps {
  children: React.ReactNode[];
  initialMobileCount: number;
  moreLabel: string;
  lessLabel: string;
  sectionAnchor?: string;
  gridClassName?: string;
  variant?: "light" | "dark";
  className?: string;
}

export function ShowMore({
  children,
  initialMobileCount,
  moreLabel,
  lessLabel,
  sectionAnchor,
  gridClassName = "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
  variant = "light",
  className,
}: ShowMoreProps) {
  const { compactMobile } = useMotionPreferences();
  const [expanded, setExpanded] = useState(false);
  const extraContainerId = useId();
  const total = children.length;
  const hasExtra = compactMobile && total > initialMobileCount;

  useEffect(() => {
    if (!sectionAnchor) return;
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === sectionAnchor) {
        setExpanded(true);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    let rafId = 0;
    if (window.location.hash === `#${sectionAnchor}`) {
      rafId = window.requestAnimationFrame(() => setExpanded(true));
    }
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("cig-open-anchor", onOpenAnchor);
    };
  }, [sectionAnchor]);

  return (
    <div className={cn("min-w-0", className)}>
      <div id={extraContainerId} className={gridClassName}>
        {children.map((child, idx) => {
          const isExtraMobile = hasExtra && idx >= initialMobileCount && !expanded;
          return (
            <div
              key={idx}
              data-extra-item={isExtraMobile ? "hidden" : "visible"}
              className={cn(
                "min-w-0",
                isExtraMobile ? "cig-extra-hidden max-md:hidden" : "cig-extra-visible"
              )}
            >
              {child}
            </div>
          );
        })}
      </div>

      {hasExtra && (
        <div className="mt-4 flex justify-center md:hidden">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={extraContainerId}
            onClick={() => setExpanded((prev) => !prev)}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98]",
              variant === "dark"
                ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                : "border-[#DDD2F2] bg-white text-[#6F42B8] hover:border-[#6F42B8] hover:bg-[#F6F4FA]"
            )}
          >
            <span>{expanded ? lessLabel : moreLabel}</span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                expanded && "rotate-180"
              )}
            />
          </button>
        </div>
      )}
    </div>
  );
}
