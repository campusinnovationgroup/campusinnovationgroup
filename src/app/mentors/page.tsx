import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, Briefcase, Mail, MessageSquare, Users } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getPublishedShowcase } from "@/lib/showcase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Mentors & Experts",
  description:
    "Des entrepreneurs et praticiens qui témoignent des réalités de l'écosystème béninois et accompagnent les équipes à l'ENEAM.",
};

export const dynamic = "force-dynamic";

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

const MENTOR_ROLES = [
  {
    icon: MessageSquare,
    title: "Témoigner",
    description:
      "Raconter les difficultés réelles rencontrées sur le terrain, sans filtre.",
  },
  {
    icon: Users,
    title: "Accompagner",
    description:
      "Conseiller et orienter les équipes pendant les 3 jours du bootcamp.",
  },
  {
    icon: Award,
    title: "Évaluer",
    description:
      "Siéger au jury final pour apprécier la pertinence des projets, selon disponibilité.",
  },
] as const;

export default async function MentorsPage() {
  const { mentors } = await getPublishedShowcase();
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
                Mentors &amp; Experts
              </p>
              <h1 className="font-serif text-[clamp(1.65rem,2.5vw+0.85rem,2.35rem)] font-semibold text-[#2A1650]">
                Des entrepreneurs qui ont vécu le terrain.
              </h1>
              <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#4F485F]">
                Des praticiens et dirigeants qui partagent les réalités concrètes
                du Bénin, conseillent les équipes et apportent un regard critique
                bienveillant.
              </p>
            </div>
          </div>

          <section className="grid gap-4 sm:grid-cols-3">
            {MENTOR_ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[16px] border border-[#E5DFF0] bg-white p-5 space-y-2"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#F6F4FA] text-[#6F42B8]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-serif text-lg font-semibold text-[#2A1650]">
                    {item.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#4F485F]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Nos mentors ({mentors.length})
            </h2>

            {mentors.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#D3C6EA] bg-white p-6 text-center text-sm sm:text-base font-medium text-[#2A1650]">
                Mentors annoncés prochainement.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {mentors.map((mentor) => {
                  const photoSrc = getSafeImageSrc(mentor.photo_url);
                  return (
                    <article
                      key={mentor.id}
                      className="flex h-full items-start gap-3.5 rounded-[16px] border border-[#E5DFF0] bg-white p-5 shadow-xs"
                    >
                      <Link
                        href={`/mentors/${mentor.id}`}
                        aria-label={`Découvrir l'histoire de ${mentor.full_name}`}
                        className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5DFF0] bg-[#EFEAF8] font-serif text-sm font-semibold text-[#6F42B8] hover:border-[#6F42B8]"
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
                            className="block h-full w-full max-h-full max-w-full object-cover object-center"
                          />
                        ) : (
                          <span aria-hidden="true">
                            {getInitials(mentor.full_name)}
                          </span>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1 space-y-1">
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
                          <p className="inline-flex items-center gap-1 text-xs text-[#6B6577] break-words">
                            <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#78520E]" aria-hidden="true" />
                            <span>{mentor.organization}</span>
                          </p>
                        )}
                        {mentor.bio && (
                          <p className="pt-1.5 border-t border-[#EFEAF7] text-xs text-[#4F485F] leading-relaxed break-words">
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
              </div>
            )}
          </section>

          <section className="rounded-[18px] border border-[#DDD2F2] bg-white p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="font-serif text-xl font-semibold text-[#2A1650]">
                Intervenir auprès des équipes
              </h2>
              <p className="text-sm text-[#4F485F]">
                Les profils des mentors sont publiés directement par
                l&apos;équipe Campus Innovation Group après prise de contact.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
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
                    <span>{partnerPhone.audienceLabel}</span>
                  </a>
                )}
              </div>
            </div>

            <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto shrink-0">
              <Link href="/partenaires">
                <span>Voir les entreprises partenaires</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
