import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/landing/HeroSection";
import { TrustBanner } from "@/components/landing/TrustBanner";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { ApproachSection } from "@/components/landing/ApproachSection";
import { BootcampSection } from "@/components/landing/BootcampSection";
import { DomainsSection } from "@/components/landing/DomainsSection";
import { MentorsSection } from "@/components/landing/MentorsSection";
import { FellowsSection } from "@/components/landing/FellowsSection";
import { PartnersSection } from "@/components/landing/PartnersSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu-principal" className="flex-1">
        <HeroSection />
        <TrustBanner />
        <ProblemSection />
        <ApproachSection />
        <BootcampSection />
        <DomainsSection />
        <MentorsSection />
        <FellowsSection />
        <PartnersSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
