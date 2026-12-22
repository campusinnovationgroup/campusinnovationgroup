import React from "react";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

export function TrustBanner() {
  return (
    <div className="border-y border-[#E9E2F5] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2.5 px-4 py-4 sm:px-6 lg:px-8 text-center">
        <ShieldCheck
          className="hidden sm:block h-4 w-4 shrink-0 text-[#8E6316]"
          aria-hidden="true"
        />
        <p className="text-xs sm:text-sm font-medium text-[#2A1650]">
          {siteConfig.trustBanner}
        </p>
      </div>
    </div>
  );
}
