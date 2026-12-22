"use client";

import React, { useId, useState } from "react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export interface MobileTabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface MobileTabsProps {
  items: MobileTabItem[];
  ariaLabel: string;
  desktopGridClassName?: string;
  variant?: "light" | "dark";
  className?: string;
}

export function MobileTabs({
  items,
  ariaLabel,
  desktopGridClassName = "md:grid md:grid-cols-3 md:gap-6",
  variant = "dark",
  className,
}: MobileTabsProps) {
  const { compactMobile, isMobile, isHydrated } = useMotionPreferences();
  const [activeIndex, setActiveIndex] = useState(0);
  const baseId = useId();

  const useMobileTabs = compactMobile && (!isHydrated || isMobile);
  const isDark = variant === "dark";

  const onTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (event.key === "ArrowRight") {
      next = (idx + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      next = (idx - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = items.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActiveIndex(next);
    const nextBtn = document.getElementById(`${baseId}-tab-${next}`);
    nextBtn?.focus();
  };

  return (
    <div className={cn("min-w-0", className)}>
      {compactMobile && (
        <div
          role="tablist"
          aria-label={ariaLabel}
          className={cn(
            "relative mb-5 grid grid-cols-3 gap-2 rounded-[14px] p-1.5 md:hidden",
            isDark
              ? "border border-white/15 bg-white/[0.06]"
              : "border border-[#E5DFF0] bg-[#F6F4FA]"
          )}
        >
          {items.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                id={`${baseId}-tab-${idx}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`${baseId}-panel-${idx}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                className={cn(
                  "relative z-10 min-h-[44px] rounded-[10px] px-2 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-colors duration-200 cursor-pointer",
                  active
                    ? isDark
                      ? "bg-[#6F42B8] text-white shadow-sm"
                      : "bg-[#6F42B8] text-white shadow-sm"
                    : isDark
                      ? "text-white/80 hover:text-white"
                      : "text-[#2A1650]/75 hover:text-[#2A1650]"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      <div className={cn("grid gap-6", desktopGridClassName)}>
        {items.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          const hiddenOnMobile = compactMobile && !isCurrent;

          return (
            <div
              key={item.id}
              id={`${baseId}-panel-${idx}`}
              role={useMobileTabs ? "tabpanel" : undefined}
              aria-labelledby={useMobileTabs ? `${baseId}-tab-${idx}` : undefined}
              data-tab-panel={hiddenOnMobile ? "inactive" : "active"}
              className={cn(
                "min-w-0",
                hiddenOnMobile && "cig-tab-inactive max-md:hidden",
                !hiddenOnMobile && compactMobile && "cig-tab-active"
              )}
            >
              {item.content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
