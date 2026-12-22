"use client";

import React, { useEffect, useState } from "react";
import { homeContent } from "@/content/fr";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { RevealCard } from "@/components/ui/RevealCard";
import { ShowMore } from "@/components/ui/ShowMore";
import { Marquee } from "@/components/ui/Marquee";
import { ContentIcon } from "@/components/ui/ContentIcon";

export function DomainsSection() {
  const { domains } = homeContent;
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "domaines") {
        setOpenId(domains.items[0].id);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, [domains.items]);

  return (
    <section
      id="domaines"
      className="scroll-mt-20 overflow-x-clip bg-white py-5 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-6">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            {domains.eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.35rem,2.2vw+0.7rem,1.95rem)] font-semibold text-[#2A1650]">
            {domains.title}
          </h2>
          <p className="mt-1 text-xs sm:text-base font-medium text-[#6F42B8]">
            {domains.subtitle}
          </p>
        </MotionReveal>

        {/* Bandeau défilant léger des domaines en pause au survol et en mode réduit */}
        <Marquee
          items={domains.items.map((item) => item.short)}
          label="Aperçu des domaines acceptés"
        />

        {/* Puce interactives : mot-clé visible, détail au toucher/clic/survol (1 ouvert à la fois) */}
        <ShowMore
          initialMobileCount={4}
          moreLabel="Voir tous les domaines"
          lessLabel="Réduire les domaines"
          sectionAnchor="domaines"
          gridClassName="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 md:gap-3"
        >
          {domains.items.map((domain) => (
            <RevealCard
              key={domain.id}
              id={domain.id}
              short={domain.short}
              detail={domain.detail}
              icon={<ContentIcon name={domain.icon} className="h-4 w-4" />}
              open={openId === domain.id}
              onOpen={() => setOpenId(domain.id)}
              onClose={() => setOpenId(null)}
            />
          ))}
        </ShowMore>
      </div>
    </section>
  );
}
