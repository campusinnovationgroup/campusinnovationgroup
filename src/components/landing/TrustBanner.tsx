import React from "react";
import { ShieldCheck, Users } from "lucide-react";
import { homeContent } from "@/content/fr";

export function TrustBanner() {
  const { trust } = homeContent;
  const marqueeText = `${trust.referentsLine} · Phase pilote ENEAM (Université d'Abomey-Calavi)`;

  return (
    <div
      id="referents"
      className="relative overflow-x-clip border-y border-[#E9E2F5] bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6 sm:py-2.5 lg:px-8 space-y-1">
        <div className="flex items-center justify-center gap-1.5 text-center">
          <ShieldCheck
            className="hidden sm:block h-4 w-4 shrink-0 text-[#78520E]"
            aria-hidden="true"
          />
          <p className="text-[13px] sm:text-sm font-medium text-[#2A1650]">
            {trust.summary}
          </p>
        </div>

        {/* Banderole défilante sobre pour les références académiques (pause au survol, fixe en mode réduit et sans JS) */}
        <div
          className="cig-marquee-viewport py-0.5"
          aria-label={trust.referentsLine}
        >
          <div className="cig-marquee-track">
            <p className="inline-flex shrink-0 items-center gap-2 pr-10 text-[13px] sm:text-sm font-medium text-[#78520E]">
              <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{marqueeText}</span>
            </p>
            <p
              aria-hidden="true"
              className="cig-marquee-clone inline-flex shrink-0 items-center gap-2 pr-10 text-[13px] sm:text-sm font-medium text-[#78520E]"
            >
              <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{marqueeText}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
