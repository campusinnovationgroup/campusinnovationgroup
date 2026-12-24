import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/landing/HeroSection";
import { TrustBanner } from "@/components/landing/TrustBanner";
import { ProblemApproachSection } from "@/components/landing/ProblemApproachSection";
import { BootcampSection } from "@/components/landing/BootcampSection";
import { DomainsSection } from "@/components/landing/DomainsSection";
import { JoinAdventureSection } from "@/components/landing/JoinAdventureSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu-principal" className="flex-1">
        <HeroSection />
        <TrustBanner />
        <ProblemApproachSection />
        <BootcampSection />
        <DomainsSection />
        <JoinAdventureSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
