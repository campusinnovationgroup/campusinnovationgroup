import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Briefcase, Users } from "lucide-react";
import { getPublishedMentorById } from "@/lib/showcase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

function getSafePhotoSrc(raw: string): string | null {
  if (!raw) return null;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(raw)) {
    return raw;
  }
  if (raw.startsWith("https://")) {
    return raw;
  }
  return null;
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const mentor = await getPublishedMentorById(id);
  if (!mentor) {
    return { title: "Mentor introuvable" };
  }
  return {
    title: `${mentor.full_name} — Mentor CIG`,
    description: `${mentor.role}${mentor.organization ? ` (${mentor.organization})` : ""} — Parcours et accompagnement au bootcamp Campus Innovation Group.`,
  };
}

export default async function MentorStoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mentor = await getPublishedMentorById(id);
  if (!mentor) {
    notFound();
  }

  const photoSrc = getSafePhotoSrc(mentor.photo_url);

  return (
    <>
      <SiteHeader />
      <main
        id="contenu-principal"
        className="flex-1 bg-[#F6F4FA] pt-28 pb-16 sm:pt-32 sm:pb-24"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            href="/#mentors"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour aux mentors</span>
          </Link>

          <article className="rounded-[20px] border border-[#E6DDF5] bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-[#EFEAF7] pb-6">
              <div className="flex h-24 w-24 sm:h-28 sm:w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E6DDF5] bg-[#EFEAF8] font-serif text-2xl font-semibold text-[#6F42B8]">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={mentor.full_name}
                    width={112}
                    height={112}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="block h-full w-full max-h-full max-w-full object-cover object-center"
                  />
                ) : (
                  <span aria-hidden="true">{getInitials(mentor.full_name)}</span>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mentor &amp; Praticien</span>
                </p>
                <h1 className="font-serif text-[clamp(1.5rem,2.4vw+0.75rem,2.2rem)] font-semibold leading-tight text-[#2A1650] break-words">
                  {mentor.full_name}
                </h1>
                <p className="text-sm sm:text-base font-medium text-[#6F42B8] break-words">
                  {mentor.role}
                </p>
                {mentor.organization && (
                  <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#4F485F] break-words">
                    <Briefcase className="h-3.5 w-3.5 text-[#78520E] shrink-0" aria-hidden="true" />
                    <span>{mentor.organization}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#2A1650]">
                Parcours &amp; expérience terrain
              </h2>
              {mentor.bio ? (
                <p className="max-w-[68ch] text-sm sm:text-base leading-relaxed text-[#2A1650] whitespace-pre-line break-words">
                  {mentor.bio}
                </p>
              ) : (
                <p className="text-sm text-[#6B6577]">
                  Le parcours détaillé de ce mentor sera publié prochainement.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[#EFEAF7] pt-5">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/postuler">
                  <span>Postuler au bootcamp</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
              <Link
                href="/partenaires"
                className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-[#6F42B8] underline underline-offset-4 hover:text-[#2A1650]"
              >
                Voir tous les mentors et partenaires
              </Link>
            </div>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
