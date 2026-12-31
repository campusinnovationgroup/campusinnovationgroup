"use client";

import React, { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface TabPanelItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabPanelProps {
  items: TabPanelItem[];
  ariaLabel: string;
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Onglets épurés soulignés : navigation simple et accessible.
 */
export function TabPanel({
  items,
  ariaLabel,
  variant = "light",
  className,
}: TabPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const baseId = useId();
  const isDark = variant === "dark";

  const onTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (event.key === "ArrowRight") next = (idx + 1) % items.length;
    else if (event.key === "ArrowLeft") next = (idx - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <div className={cn("min-w-0", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "flex flex-wrap items-center gap-4 sm:gap-8 border-b",
          isDark ? "border-white/25" : "border-[#E5DFF0]"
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
                "relative -mb-px inline-flex min-h-[44px] min-w-[44px] items-center border-b-2 px-1 py-2 text-sm sm:text-base font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2",
                isDark
                  ? "focus-visible:outline-white"
                  : "focus-visible:outline-[#6F42B8]",
                active
                  ? isDark
                    ? "border-white text-white font-semibold"
                    : "border-[#6F42B8] text-[#6F42B8] font-semibold"
                  : isDark
                    ? "border-transparent text-white/80 hover:text-white"
                    : "border-transparent text-[#6B6577] hover:text-[#2A1650]"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="pt-5">
        {items.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={item.id}
              id={`${baseId}-panel-${idx}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${idx}`}
              aria-hidden={!isCurrent}
              data-tab-panel={isCurrent ? "active" : "inactive"}
              className={cn(
                "cig-tabpanel-item min-w-0",
                !isCurrent && "cig-js-hidden"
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
