import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/landing/HeroSection";
import { MarqueeBanner } from "@/components/MarqueeBanner";
import { ProblemApproachSection } from "@/components/landing/ProblemApproachSection";
import { BootcampSection } from "@/components/landing/BootcampSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu-principal" className="flex-1">
        <HeroSection />
        <MarqueeBanner />
        <ProblemApproachSection />
        <BootcampSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
