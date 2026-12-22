"use client";

import React from "react";
import { ShieldCheck, Users } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Collapsible } from "@/components/ui/Collapsible";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export function TrustBanner() {
  const { isReduced } = useMotionPreferences();
  const referentsText = `Référents académiques : ${siteConfig.governance.academicReferents.join(", ")}`;

  return (
    <div className="relative overflow-x-clip border-y border-[#E9E2F5] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 px-4 py-3 sm:px-6 sm:py-4 lg:px-8 text-center">
        <div className="flex flex-col items-center gap-1 md:flex-row md:gap-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="hidden sm:block h-4 w-4 shrink-0 text-[#78520E]"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm font-medium text-[#2A1650]">
              Mené avec l&apos;accord de la Direction de l&apos;ENEAM
            </p>
          </div>

          <span className="hidden md:inline text-[#6B6577]" aria-hidden="true">
            ·
          </span>

          <Collapsible
            label="Voir les référents académiques"
            closedLabel="Voir les référents"
            openLabel="Masquer les référents"
            mobileOnly
            sectionAnchor="referents"
            leadingIcon={<Users className="h-3.5 w-3.5 text-[#78520E]" aria-hidden="true" />}
            triggerClassName="mx-auto w-auto rounded-full border-[#E9E2F5] bg-[#FBF9FE] px-3.5 py-1.5 text-xs font-medium text-[#78520E]"
          >
            <p className="pt-1.5 md:pt-0 text-xs sm:text-sm font-medium text-[#2A1650]">
              {referentsText}
            </p>
          </Collapsible>
        </div>
      </div>

      {/* Fine ligne or qui se dessine sous le bandeau */}
      <div
        aria-hidden="true"
        className={cn(
          "mx-auto h-[2px] max-w-xs origin-center bg-gradient-to-r from-transparent via-[#B8862D] to-transparent",
          !isReduced && "cig-banner-in"
        )}
      />
    </div>
  );
}