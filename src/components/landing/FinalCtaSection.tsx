import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeContent } from "@/content/fr";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  const { finalCta } = homeContent;

  return (
    <section className="bg-white py-6 md:py-12">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <h2 className="font-serif text-[clamp(1.375rem,2vw+0.7rem,1.85rem)] font-semibold text-[#2A1650]">
          {finalCta.title}
        </h2>
        <Button asChild size="lg" className="w-full sm:w-auto shrink-0">
          <Link href="/postuler">
            <span>{finalCta.button}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
