import React from "react";
import Link from "next/link";
import { Building2, ExternalLink } from "lucide-react";
import { homeContent } from "@/content/fr";
import type { PublicMentorItem, PublicPartnerItem } from "@/lib/types";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

interface MentorsPartnersSectionProps {
  mentors: PublicMentorItem[];
  partners: PublicPartnerItem[];
}

function getInitials(label: string): string {
  const parts = label
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "CIG";
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("");
}

function getSafeImageSrc(raw: string): string | null {
  if (!raw) return null;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(raw)) {
    return raw;
  }
  if (raw.startsWith("https://")) {
    return raw;
  }
  return null;
}

export function MentorsPartnersSection({
  mentors,
  partners,
}: MentorsPartnersSectionProps) {
  const { showcase } = homeContent;

  return (
    <section className="overflow-x-clip bg-[#F6F4FA] py-6 md:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-7 md:space-y-9">
        {/* Bloc 1 : Mentors ajoutés par l'équipe d'administration */}
        <div id="mentors" className="scroll-mt-20 space-y-3.5">
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {showcase.mentorsEyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-[clamp(1.3rem,2.2vw+0.7rem,1.9rem)] font-semibold text-[#2A1650]">
              {showcase.mentorsTitle}
            </h2>
          </div>

          {mentors.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white px-4 py-4 text-center">
              <p className="font-serif text-sm sm:text-base font-medium text-[#2A1650]">
                {showcase.mentorsEmpty}
              </p>
            </div>
          ) : (
            <MobileCarousel
              label="Mentors et experts"
              itemLabels={mentors.map((m) => m.full_name)}
              autoAdvanceMs={0}
              desktopGridClassName="md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4"
            >
              {mentors.map((mentor) => {
                const photoSrc = getSafeImageSrc(mentor.photo_url);
                return (
                <article
                  key={mentor.id}
                  className="flex h-full items-start gap-3.5 rounded-[16px] border border-[#E5DFF0] bg-white p-4 shadow-xs"
                >
                  <Link
                    href={`/mentors/${mentor.id}`}
                    aria-label={`Découvrir l'histoire de ${mentor.full_name}`}
                    className="group flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5DFF0] bg-[#EFEAF8] font-serif text-sm font-semibold text-[#6F42B8] transition-colors hover:border-[#6F42B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8]"
                  >
                    {photoSrc ? (
                      <img
                        src={photoSrc}
                        alt={mentor.full_name}
                        width={64}
                        height={64}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="block h-full w-full max-h-full max-w-full object-cover object-center transition-transform duration-150 group-hover:scale-105"
                      />
                    ) : (
                      <span aria-hidden="true">{getInitials(mentor.full_name)}</span>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="font-serif text-base font-semibold leading-snug text-[#2A1650] break-words">
                      <Link
                        href={`/mentors/${mentor.id}`}
                        className="inline-flex min-h-[44px] items-center hover:text-[#6F42B8] hover:underline underline-offset-4"
                      >
                        {mentor.full_name}
                      </Link>
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-[#6F42B8] break-words">
                      {mentor.role}
                    </p>
                    {mentor.organization && (
                      <p className="text-xs text-[#6B6577] break-words">
                        {mentor.organization}
                      </p>
                    )}
                    {mentor.bio && (
                      <p className="mt-1.5 border-t border-[#EFEAF7] pt-1.5 text-xs text-[#4F485F] leading-relaxed break-words">
                        <span className="font-semibold text-[#78520E]">
                          Parcours :
                        </span>{" "}
                        <span className="line-clamp-2">{mentor.bio}</span>{" "}
                        <Link
                          href={`/mentors/${mentor.id}`}
                          className="font-medium text-[#6F42B8] underline underline-offset-2 hover:text-[#2A1650]"
                        >
                          Lire son histoire
                        </Link>
                      </p>
                    )}
                  </div>
                </article>
                );
              })}
            </MobileCarousel>
          )}
        </div>

        {/* Bloc 2 : Entreprises & institutions partenaires ajoutées dans /admin */}
        <div
          id="partenaires"
          className="scroll-mt-20 border-t border-[#E6DDF5] pt-6 md:pt-7 space-y-3.5"
        >
          <div className="max-w-[70ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {showcase.partnersEyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-[clamp(1.3rem,2.2vw+0.7rem,1.9rem)] font-semibold text-[#2A1650]">
              {showcase.partnersTitle}
            </h2>
          </div>

          {partners.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white px-4 py-4 text-center">
              <p className="font-serif text-sm sm:text-base font-medium text-[#2A1650]">
                {showcase.partnersEmpty}
              </p>
            </div>
          ) : (
            <MobileCarousel
              label="Entreprises partenaires"
              itemLabels={partners.map((p) => p.name)}
              autoAdvanceMs={0}
              desktopGridClassName="md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4"
            >
              {partners.map((partner) => {
                const logoSrc = getSafeImageSrc(partner.logo_url);
                return (
                <article
                  key={partner.id}
                  className="flex h-full items-start gap-3.5 rounded-[16px] border border-[#E5DFF0] bg-white p-4 shadow-xs"
                >
                  <div className="flex h-12 w-20 sm:h-14 sm:w-24 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#E5DFF0] bg-[#FBF9FE] p-1.5 font-serif text-sm font-semibold text-[#2A1650]">
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={`Logo de ${partner.name}`}
                        width={96}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="block h-full w-full max-h-full max-w-full object-contain object-center"
                      />
                    ) : (
                      <Building2
                        className="h-5 w-5 text-[#6F42B8]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-serif text-base font-semibold leading-snug text-[#2A1650] break-words">
                        {partner.name}
                      </h3>
                      {partner.website_url && /^https?:\/\//i.test(partner.website_url) && (
                        <a
                          href={partner.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Site de ${partner.name}`}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center -my-2 text-[#6F42B8] hover:text-[#2A1650]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    {partner.sector && (
                      <p className="text-xs font-medium text-[#78520E] break-words">
                        {partner.sector}
                      </p>
                    )}
                    {partner.contribution && (
                      <p className="pt-0.5 text-xs text-[#4F485F] leading-snug break-words">
                        {partner.contribution}
                      </p>
                    )}
                  </div>
                </article>
                );
              })}
            </MobileCarousel>
          )}
        </div>
      </div>
    </section>
  );
}
