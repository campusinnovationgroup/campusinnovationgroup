"use client";

import React, { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { homeContent } from "@/content/fr";
import { cn } from "@/lib/utils";

export function FaqAccordion({ className }: { className?: string }) {
  const { faq } = homeContent;
  const [openId, setOpenId] = useState<string | null>(faq.items[0]?.id ?? null);
  const baseId = useId();

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={cn("grid gap-2.5", className)}>
      {faq.items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${baseId}-faq-${item.id}`;

        return (
            <div
              key={item.id}
              className={cn(
                "rounded-[14px] border bg-white px-4 sm:px-5",
                isOpen ? "border-[#6F42B8]/45" : "border-[#E5DFF0]"
              )}
            >
              <h3 className="m-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-4 py-2.5 text-left font-serif text-[15px] sm:text-base font-medium text-[#2A1650] hover:text-[#6F42B8] cursor-pointer"
                >
                  <span className="min-w-0 break-words leading-snug">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6F42B8]"
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                data-open={isOpen ? "true" : "false"}
                aria-hidden={!isOpen}
                className={cn(
                  "cig-collapsible-panel",
                  !isOpen && "cig-js-hidden"
                )}
              >
                <p className="max-w-[70ch] pb-3.5 text-sm leading-relaxed text-[#4F485F]">
                  {item.answer}
                </p>
              </div>
            </div>
        );
      })}
    </div>
  );
}
