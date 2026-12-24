import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/landing/HeroSection";
import { TrustBanner } from "@/components/landing/TrustBanner";
import { ProblemApproachSection } from "@/components/landing/ProblemApproachSection";
import { BootcampSection } from "@/components/landing/BootcampSection";
import { DomainsSection } from "@/components/landing/DomainsSection";
import { MentorsPartnersSection } from "@/components/landing/MentorsPartnersSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { getPublishedShowcase } from "@/lib/showcase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { mentors, partners } = await getPublishedShowcase();

  return (
    <>
      <SiteHeader />
      <main id="contenu-principal" className="flex-1">
        <HeroSection />
        <TrustBanner />
        <ProblemApproachSection />
        <BootcampSection />
        <DomainsSection />
        <MentorsPartnersSection mentors={mentors} partners={partners} />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
