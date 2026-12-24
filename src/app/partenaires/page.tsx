import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2, Mail, Phone, Users } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getPublishedShowcase } from "@/lib/showcase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Mentors & Partenaires",
  description:
    "Mentors, entrepreneurs et organisations partenaires accompagnant la phase pilote Campus Innovation Group à l'ENEAM.",
};

export const dynamic = "force-dynamic";

export default async function PartenairesPage() {
  const { mentors, partners } = await getPublishedShowcase();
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
                Partenaires &amp; Mentors
              </p>
              <h1 className="font-serif text-[clamp(1.65rem,2.5vw+0.85rem,2.35rem)] font-semibold text-[#2A1650]">
                Les praticiens et organisations engagés dans le pilote.
              </h1>
              <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#4F485F]">
                Les mentors et entreprises partenaires sont publiés directement
                par l&apos;équipe Campus Innovation Group après échange direct,
                sans formulaire en ligne requis.
              </p>
            </div>
          </div>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Mentors &amp; Experts ({mentors.length})</span>
            </div>

            {mentors.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white p-6 text-sm text-[#4F485F]">
                Les profils des mentors confirmés apparaîtront ici dès leur
                ajout par l&apos;équipe CIG.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {mentors.map((mentor) => (
                  <article
                    key={mentor.id}
                    className="rounded-[16px] border border-[#E5DFF0] bg-white p-5 space-y-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/mentors/${mentor.id}`}
                        aria-label={`Découvrir l'histoire de ${mentor.full_name}`}
                        className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5DFF0] bg-[#EFEAF8] font-serif text-sm font-semibold text-[#6F42B8] hover:border-[#6F42B8]"
                      >
                        {mentor.photo_url ? (
                          <img
                            src={mentor.photo_url}
                            alt={mentor.full_name}
                            width={56}
                            height={56}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="block h-full w-full max-h-full max-w-full object-cover"
                          />
                        ) : (
                          <span aria-hidden="true">
                            {mentor.full_name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </Link>
                      <div className="min-w-0">
                        <h2 className="font-serif text-lg font-semibold text-[#2A1650] break-words">
                          {mentor.full_name}
                        </h2>
                        <p className="text-sm font-medium text-[#6F42B8] break-words">
                          {mentor.role}
                        </p>
                        {mentor.organization && (
                          <p className="text-xs text-[#6B6577] break-words">
                            {mentor.organization}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="border-t border-[#EFEAF7] pt-2 text-xs leading-relaxed text-[#4F485F] break-words">
                      {mentor.bio ? (
                        <>
                          <span className="font-semibold text-[#78520E]">
                            Parcours :
                          </span>{" "}
                          <span className="line-clamp-3">{mentor.bio}</span>{" "}
                        </>
                      ) : null}
                      <Link
                        href={`/mentors/${mentor.id}`}
                        className="font-medium text-[#6F42B8] underline underline-offset-2 hover:text-[#2A1650]"
                      >
                        Lire son histoire
                      </Link>
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Entreprises &amp; Institutions ({partners.length})</span>
            </div>

            {partners.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white p-6 text-sm text-[#4F485F]">
                Les organisations partenaires apparaîtront ici dès leur
                publication par l&apos;équipe CIG.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {partners.map((partner) => (
                  <article
                    key={partner.id}
                    className="flex items-start gap-3 rounded-[16px] border border-[#E5DFF0] bg-white p-5"
                  >
                    <div className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#E5DFF0] bg-[#FBF9FE] p-1">
                      {partner.logo_url ? (
                        <img
                          src={partner.logo_url}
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
                      <h2 className="font-serif text-lg font-semibold text-[#2A1650] break-words">
                        {partner.name}
                      </h2>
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
                ))}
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
                bootcamp par échange direct :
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
            </div>

            <Button asChild size="lg" className="w-full sm:w-auto shrink-0">
              <Link href="/postuler">Postuler (étudiants)</Link>
            </Button>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
