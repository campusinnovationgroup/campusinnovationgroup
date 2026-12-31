import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Mail, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getPublishedShowcase } from "@/lib/showcase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Entreprises & Partenaires",
  description:
    "Organisations partenaires, entreprises et institutions soutenant la phase pilote de Campus Innovation Group à l'ENEAM.",
};

export const dynamic = "force-dynamic";

function getSafeLogoSrc(raw: string): string | null {
  if (!raw) return null;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(raw)) {
    return raw;
  }
  if (raw.startsWith("https://")) {
    return raw;
  }
  return null;
}

const SUPPORT_WAYS = [
  {
    title: "Soutenir le bootcamp",
    description: "Contribuer à l'organisation logistique de la phase pilote à l'ENEAM.",
  },
  {
    title: "Offrir des lots ou des services",
    description: "Mettre des ressources utiles à disposition des équipes lauréates.",
  },
  {
    title: "Proposer un problème réel",
    description: "Soumettre un défi concret étudié sur le terrain par les participants.",
  },
  {
    title: "Devenir mentor",
    description: "Accompagner les équipes et partager votre expérience métier.",
  },
] as const;

export default async function PartenairesPage() {
  const { partners } = await getPublishedShowcase();
  const partnerPhone = siteConfig.contact.phones[1];

  return (
    <>
      <SiteHeader />
      <main
        id="contenu-principal"
        className="flex-1 bg-[#F6F4FA] pt-28 pb-16 sm:pt-32 sm:pb-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </Link>

            <div className="space-y-2.5 max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
                Entreprises &amp; Institutions
              </p>
              <h1 className="font-serif text-[clamp(1.65rem,2.5vw+0.85rem,2.35rem)] font-semibold text-[#2A1650]">
                Entreprises : investissez dans la relève.
              </h1>
              <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#4F485F]">
                Un problème de votre organisation étudié sur le terrain par une
                équipe pluridisciplinaire encadrée, des solutions testées et un
                contact direct avec de jeunes talents.
              </p>
            </div>
          </div>

          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUPPORT_WAYS.map((way) => (
              <div
                key={way.title}
                className="rounded-[16px] border border-[#E5DFF0] bg-white p-5 space-y-1.5"
              >
                <h2 className="font-serif text-base font-semibold text-[#2A1650]">
                  {way.title}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-[#4F485F]">
                  {way.description}
                </p>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Organisations partenaires ({partners.length})</span>
            </div>

            {partners.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white p-6 text-center text-sm sm:text-base font-medium text-[#2A1650]">
                Entreprises partenaires annoncées prochainement.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {partners.map((partner) => {
                  const logoSrc = getSafeLogoSrc(partner.logo_url);
                  return (
                    <article
                      key={partner.id}
                      className="flex items-start gap-3 rounded-[16px] border border-[#E5DFF0] bg-white p-5"
                    >
                      <div className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#E5DFF0] bg-[#FBF9FE] p-1">
                        {logoSrc ? (
                          <img
                            src={logoSrc}
                            alt={`Logo de ${partner.name}`}
                            width={80}
                            height={48}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="block h-full w-full max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Building2
                            className="h-5 w-5 text-[#6F42B8]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-serif text-lg font-semibold text-[#2A1650] break-words">
                          {partner.name}
                        </h3>
                        {partner.sector && (
                          <p className="text-xs font-semibold text-[#78520E] break-words">
                            {partner.sector}
                          </p>
                        )}
                        {partner.contribution && (
                          <p className="text-sm text-[#4F485F] break-words">
                            {partner.contribution}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-[18px] border border-[#DDD2F2] bg-white p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="font-serif text-xl font-semibold text-[#2A1650]">
                Contact direct organisations
              </h2>
              <p className="text-sm text-[#4F485F]">
                Pour soumettre une problématique réelle ou accompagner le
                bootcamp par échange direct (sans formulaire requis) :
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-[#2A1650]">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[#6F42B8] hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{siteConfig.contact.email}</span>
                </a>
                {partnerPhone && (
                  <a
                    href={partnerPhone.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[#6F42B8] hover:underline"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{partnerPhone.audienceLabel}</span>
                  </a>
                )}
              </div>
              <p className="text-xs text-[#6B6577]">
                Phase pilote autorisée par la Direction de l&apos;ENEAM.
                Constitution juridique en cours.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                <Link href="/mentors">
                  <span>Découvrir nos mentors</span>
                </Link>
              </Button>
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/postuler">
                  <span>Postuler (étudiants)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
