"use client";

import React, { useId, useState } from "react";
import { homeContent } from "@/content/fr";
import { cn } from "@/lib/utils";

export function DomainRotator() {
  const { domains } = homeContent;
  const [activeIndex, setActiveIndex] = useState(0);
  const baseId = useId();

  return (
    <div data-domains-block="true" className="space-y-3 text-[#2A1650]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
          {domains.title}
        </p>
        <p className="text-xs font-medium text-[#6B6577]">
          {domains.subtitle}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Domaines éligibles"
        className="flex flex-wrap items-center gap-2.5"
      >
        {domains.items.map((domain, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={domain.id}
              id={`${baseId}-tab-${idx}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${idx}`}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "inline-flex min-h-[44px] min-w-[44px] items-center rounded-full px-3.5 py-2 text-xs sm:text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8]",
                isActive
                  ? "bg-[#8257C5] text-white font-semibold"
                  : "bg-[#F6F4FA] text-[#4F485F] hover:bg-[#EBE3F8] hover:text-[#2A1650]"
              )}
            >
              <span>{domain.short}</span>
            </button>
          );
        })}
      </div>

      <div className="cig-domain-stage text-xs sm:text-sm text-[#4F485F]">
        {domains.items.map((domain, idx) => {
          const isActive = idx === activeIndex;
          return (
            <article
              key={domain.id}
              id={`${baseId}-panel-${idx}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${idx}`}
              aria-hidden={!isActive}
              className={cn(
                "cig-domain-panel",
                !isActive && "cig-js-hidden"
              )}
            >
              <span className="font-semibold text-[#2A1650]">
                {domain.short} :
              </span>{" "}
              <span>{domain.detail}</span>
            </article>
          );
        })}
      </div>
    </div>
  );
}
