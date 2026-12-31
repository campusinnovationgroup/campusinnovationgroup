import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  const { join } = homeContent;

  return (
    <section
      id="rejoindre"
      className="scroll-mt-20 bg-white py-10 md:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center">
          <h2 className="font-serif text-[clamp(1.4rem,2.3vw+0.75rem,2.1rem)] font-semibold text-[#2A1650]">
            {join.title}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {join.cards.map((card, idx) => (
            <article
              key={card.id}
              className="flex flex-col justify-between gap-5 rounded-[18px] border border-[#E5DFF0] bg-[#F6F4FA] p-6 sm:p-7"
            >
              <div className="space-y-1.5">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#2A1650]">
                  {card.title}
                </h3>
                <p className="text-sm text-[#4F485F] leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div>
                <Button
                  asChild
                  variant={idx === 0 ? "primary" : "secondary"}
                  size="lg"
                  className={idx === 1 ? "bg-white hover:bg-[#EFEAF8]" : undefined}
                >
                  <Link href={card.href}>
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
