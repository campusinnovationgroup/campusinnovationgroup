import React from "react";
import { ShieldCheck, Users } from "lucide-react";
import { homeContent } from "@/content/fr";

export function TrustBanner() {
  const { trust } = homeContent;

  return (
    <div
      id="referents"
      className="relative overflow-x-clip border-y border-[#E9E2F5] bg-white"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-1 px-4 py-2 sm:px-6 sm:py-2.5 lg:px-8 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <ShieldCheck
            className="hidden sm:block h-4 w-4 shrink-0 text-[#78520E]"
            aria-hidden="true"
          />
          <p className="text-[13px] sm:text-sm font-medium text-[#2A1650]">
            {trust.summary}
          </p>
        </div>

        <div className="flex items-center justify-center gap-1.5">
          <Users
            className="hidden sm:block h-3.5 w-3.5 shrink-0 text-[#78520E]"
            aria-hidden="true"
          />
          <p className="text-[13px] sm:text-sm font-medium text-[#78520E]">
            {trust.referentsLine}
          </p>
        </div>
      </div>
    </div>
  );
}
