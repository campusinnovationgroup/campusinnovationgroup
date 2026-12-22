import React from "react";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function FellowsSection() {
  return (
    <section id="fellows" className="scroll-mt-20 bg-[#EFEAF8] py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[20px] border border-[#DDD2F2] bg-white/85 p-6 sm:p-12 shadow-[0_10px_30px_-14px_rgba(42,22,80,0.12)]">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D6F5] bg-[#F6F4FA] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CIG Innovation Fellows</span>
              </div>
              <h2 className="font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
                Rejoignez la communauté qui construit l&apos;écosystème
              </h2>
              <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
                Au-delà du bootcamp, des étudiants engagés peuvent contribuer à
                détecter et mobiliser les talents, organiser des activités sur les
                campus, nouer des partenariats et rechercher des financements pour
                les projets prometteurs. Participer au bootcamp et devenir Fellow
                sont deux engagements complémentaires et indépendants.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Button asChild size="lg">
                <Link href="/postuler?profil=fellow">
                  <span>Devenir Fellow</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
