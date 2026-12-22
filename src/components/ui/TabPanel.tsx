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
 * Onglets animés accessibles (ordinateur et mobile) :
 * affiche un seul onglet à la fois avec indicateur glissant et contenu en fondu.
 * Toutes les données restent dans le HTML initial.
 */
export function TabPanel({
  items,
  ariaLabel,
  variant = "dark",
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
          "relative mb-4 grid grid-cols-3 gap-2 rounded-[14px] p-1.5 sm:max-w-md",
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
                "relative z-10 min-h-[44px] rounded-[10px] px-3 py-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] transition-all duration-200 cursor-pointer",
                active
                  ? "bg-[#6F42B8] text-white shadow-sm"
                  : isDark
                    ? "text-white/80 hover:text-white"
                    : "text-[#2A1650]/80 hover:text-[#2A1650]"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1">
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
                "cig-tabpanel-item col-start-1 row-start-1 min-w-0 transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
                isCurrent
                  ? "visible opacity-100 translate-y-0"
                  : "invisible pointer-events-none opacity-0 translate-y-2"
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
