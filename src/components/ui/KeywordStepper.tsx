"use client";

import React, { useId, useState } from "react";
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
 * Frise éditoriale épurée à 6 étapes : filet supérieur violet sur l'étape active,
 * texte minimal et une seule ligne explicative affichée à la fois.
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
    <div className="min-w-0 space-y-5">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-6"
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
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "flex min-h-[48px] items-baseline gap-2 border-t-2 pt-2.5 pb-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8]",
                active
                  ? "border-[#6F42B8] text-[#2A1650]"
                  : "border-[#E5DFF0] text-[#6B6577] hover:border-[#8257C5] hover:text-[#2A1650]"
              )}
            >
              <span
                className={cn(
                  "text-xs font-semibold tabular-nums",
                  active ? "text-[#6F42B8]" : "text-[#8257C5]"
                )}
              >
                0{idx + 1}
              </span>
              <span className="font-serif text-base font-semibold">
                {stage.short}
              </span>
            </button>
          );
        })}
      </div>

      {/* Une seule phrase claire sans boîte lourde */}
      <div>
        {stages.map((stage, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <p
              key={stage.id}
              id={`${baseId}-panel-${idx}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-kw-${idx}`}
              aria-hidden={!isCurrent}
              aria-live={isCurrent ? "polite" : undefined}
              className={cn(
                "cig-stepper-panel text-sm sm:text-base text-[#4F485F]",
                !isCurrent && "cig-js-hidden"
              )}
            >
              <span className="font-semibold text-[#6F42B8]">
                {stage.short} :
              </span>{" "}
              {stage.detail}
            </p>
          );
        })}
      </div>
    </div>
  );
}
