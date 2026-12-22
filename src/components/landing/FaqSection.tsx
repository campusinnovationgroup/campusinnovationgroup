"use client";

import React, { useEffect, useId, useState } from "react";
import { Plus } from "lucide-react";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { InfoDrawer } from "@/components/ui/InfoDrawer";
import { cn } from "@/lib/utils";

export function FaqSection() {
  const { faq } = homeContent;
  const [openId, setOpenId] = useState<string | null>(null);
  const baseId = useId();

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "faq") {
        setOpenId((prev) => prev ?? faq.items[0].id);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, [faq.items]);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="scroll-mt-20 overflow-x-clip bg-[#F6F4FA] py-5 md:py-16"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-5">
        <MotionReveal className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {faq.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
              {faq.title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#6B6577]">
              {faq.subtitle}
            </p>
          </div>

          <InfoDrawer
            triggerLabel={faq.drawerTrigger}
            title={faq.drawerTitle}
            variant="light"
          >
            <dl className="space-y-4">
              {faq.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[14px] border border-[#EFEAF7] bg-[#FBF9FE] p-4"
                >
                  <dt className="font-serif text-base font-semibold text-[#2A1650]">
                    {item.question}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[#6B6577]">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </InfoDrawer>
        </MotionReveal>

        {/* Accordéon exclusif : 6 questions courtes, toutes fermées à l'ouverture */}
        <div className="grid gap-2 md:gap-2.5">
          {faq.items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${baseId}-faq-${item.id}`;

            return (
              <div
                key={item.id}
                className={cn(
                  "rounded-[14px] border bg-white px-4 sm:px-5 transition-colors duration-200",
                  isOpen ? "border-[#6F42B8]/45" : "border-[#E5DFF0]"
                )}
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-4 py-2 text-left font-serif text-[15px] sm:text-lg font-medium text-[#2A1650] transition-colors hover:text-[#6F42B8] cursor-pointer active:scale-[0.99]"
                  >
                    <span className="min-w-0 break-words leading-snug">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6F42B8] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        isOpen ? "rotate-45" : "rotate-0"
                      )}
                    >
                      <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  data-open={isOpen ? "true" : "false"}
                  aria-hidden={!isOpen}
                  className={cn(
                    "cig-collapsible-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div
                    className={cn(
                      "cig-collapsible-inner overflow-hidden transition-[opacity,transform] duration-300",
                      isOpen
                        ? "visible opacity-100 translate-y-0"
                        : "invisible opacity-0 -translate-y-1"
                    )}
                  >
                    <p className="max-w-[70ch] pb-3.5 text-sm sm:text-[15px] leading-relaxed text-[#6B6577]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
