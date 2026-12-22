"use client";

import React, { useId, useState } from "react";
import { ContentIcon } from "@/components/ui/ContentIcon";
import type { ContentIconKey } from "@/content/fr";
import { cn } from "@/lib/utils";

export interface KeywordStage {
  id: string;
  short: string;
  detail: string;
  icon: ContentIconKey;
}

interface KeywordStepperProps {
  stages: readonly KeywordStage[];
  activeIndex?: number;
  onActiveIndexChange?: (idx: number) => void;
  ariaLabel?: string;
}

/**
 * Parcours à mots-clés cliquables :
 * seuls les 6 mots-clés sont visibles en permanence ;
 * une phrase de <= 8 mots change au toucher, au clavier ou au défilement.
 */
export function KeywordStepper({
  stages,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  ariaLabel = "Les six étapes du parcours",
}: KeywordStepperProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const baseId = useId();

  const activeIdx =
    typeof controlledIndex === "number" ? controlledIndex : internalIndex;

  const setActive = (idx: number) => {
    setInternalIndex(idx);
    onActiveIndexChange?.(idx);
  };

  const handleKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (idx + 1) % stages.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (idx - 1 + stages.length) % stages.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = stages.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActive(next);
    document.getElementById(`${baseId}-kw-${next}`)?.focus();
  };

  return (
    <div className="min-w-0 space-y-4">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
      >
        {stages.map((stage, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={stage.id}
              id={`${baseId}-kw-${idx}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${idx}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActive(idx)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(idx);
              }}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "flex min-h-[48px] items-center gap-2 rounded-[12px] border px-3 py-2 text-left transition-all duration-200 cursor-pointer active:scale-[0.98]",
                active
                  ? "border-[#6F42B8] bg-[#6F42B8] text-white shadow-[0_6px_16px_-6px_rgba(111,66,184,0.45)]"
                  : "border-[#E6DDF5] bg-[#FBF9FE] text-[#2A1650] hover:border-[#6F42B8]/50 hover:bg-white"
              )}
            >
              <ContentIcon
                name={stage.icon}
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-[#E5C178]" : "text-[#6F42B8]"
                )}
              />
              <span className="min-w-0 truncate font-serif text-sm font-semibold">
                {stage.short}
              </span>
            </button>
          );
        })}
      </div>

      {/* Panneau de la phrase active (toutes les étapes présentes dans le HTML) */}
      <div className="rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="grid grid-cols-1">
          {stages.map((stage, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <div
                key={stage.id}
                id={`${baseId}-panel-${idx}`}
                role="tabpanel"
                aria-labelledby={`${baseId}-kw-${idx}`}
                aria-hidden={!isCurrent}
                className={cn(
                  "cig-stepper-panel col-start-1 row-start-1 flex items-center gap-3 transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  isCurrent
                    ? "visible opacity-100 translate-y-0"
                    : "invisible pointer-events-none opacity-0 translate-y-2"
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFEAF7] text-[#6F42B8]">
                  <ContentIcon name={stage.icon} className="h-4 w-4" />
                </span>
                <p
                  aria-live={isCurrent ? "polite" : undefined}
                  className="text-sm sm:text-base font-medium text-[#2A1650]"
                >
                  {stage.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
