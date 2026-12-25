import React from "react";
import { ShieldCheck, Users } from "lucide-react";
import { homeContent } from "@/content/fr";

export function TrustBanner() {
  const { trust } = homeContent;
  const referentsFull = `${trust.referentsLine} · Phase pilote ENEAM (Université d'Abomey-Calavi)`;
  const combinedAriaLabel = `${trust.summary} · ${referentsFull}`;

  return (
    <div
      id="referents"
      className="relative overflow-x-clip border-y border-[#E9E2F5] bg-white"
    >
      <div
        className="cig-marquee-viewport py-2.5 sm:py-3 px-4"
        aria-label={combinedAriaLabel}
      >
        <div className="cig-marquee-track">
          <p className="cig-marquee-item text-[13px] sm:text-sm font-medium text-[#2A1650]">
            <ShieldCheck
              className="inline-block h-4 w-4 shrink-0 align-[-3px] text-[#78520E] mr-1"
              aria-hidden="true"
            />
            <span>{trust.summary}</span>
            <span className="text-[#B8862D] mx-1.5" aria-hidden="true">
              ·
            </span>
            <Users
              className="inline-block h-3.5 w-3.5 shrink-0 align-[-2px] text-[#78520E] mr-1"
              aria-hidden="true"
            />
            <span className="text-[#78520E]">{referentsFull}</span>
          </p>

          <p
            aria-hidden="true"
            className="cig-marquee-item cig-marquee-clone text-[13px] sm:text-sm font-medium text-[#2A1650]"
          >
            <ShieldCheck
              className="inline-block h-4 w-4 shrink-0 align-[-3px] text-[#78520E] mr-1"
              aria-hidden="true"
            />
            <span>{trust.summary}</span>
            <span className="text-[#B8862D] mx-1.5" aria-hidden="true">
              ·
            </span>
            <Users
              className="inline-block h-3.5 w-3.5 shrink-0 align-[-2px] text-[#78520E] mr-1"
              aria-hidden="true"
            />
            <span className="text-[#78520E]">{referentsFull}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
