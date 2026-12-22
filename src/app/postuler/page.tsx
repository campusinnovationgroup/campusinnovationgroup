import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarX2 } from "lucide-react";
import { isApplicationClosed, siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/Logo";
import { ApplicationWizard } from "@/components/forms/ApplicationWizard";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Postuler au bootcamp",
  description:
    "Formulaire officiel de candidature au bootcamp pilote et à la communauté CIG Innovation Fellows à l'ENEAM (Université d'Abomey-Calavi).",
};

export const dynamic = "force-dynamic";

interface PostulerPageProps {
  searchParams: Promise<{ profil?: string }>;
}

export default async function PostulerPage({ searchParams }: PostulerPageProps) {
  const params = await searchParams;
  const focusFellow = params.profil === "fellow";
  const closed = isApplicationClosed();
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.TURNSTILE_SITE_KEY ||
    "";

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F4FA]">
      <header className="border-b border-[#E6DDF5] bg-white pt-[env(safe-area-inset-top)]">
        <a
          href="#contenu-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#6F42B8] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
        >
          Aller au contenu principal
        </a>
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <Link
            href="/"
            aria-label="Campus Innovation Group — Retour à l'accueil"
            className="inline-flex min-h-[44px] min-w-0 items-center rounded-lg px-1"
          >
            <BrandLogo variant="color" layout="horizontal" />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs sm:text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Accueil</span>
          </Link>
        </div>
      </header>

      <main id="contenu-principal" className="flex-1 py-8 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {closed ? (
            <div className="rounded-[18px] border border-[#E6DDF5] bg-white p-8 sm:p-10 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F6F4FA] text-[#6F42B8]">
                <CalendarX2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-serif text-2xl sm:text-3xl font-semibold text-[#2A1650]">
                Les candidatures sont closes
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#6B6577]">
                La date limite de dépôt des candidatures pour cette phase pilote
                ({siteConfig.dates.applicationDeadlineLabel}) est dépassée.
              </p>
              <p className="mt-2 text-sm text-[#6B6577]">
                Pour toute demande d&apos;information sur les prochaines
                éditions, écrivez à{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex min-h-[44px] items-center break-all font-medium text-[#6F42B8] underline"
                >
                  {siteConfig.contact.email}
                </a>
                .
              </p>
              <div className="mt-6">
                <Button asChild>
                  <Link href="/">Retour à l&apos;accueil</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
                  {siteConfig.hero.eyebrow}
                </p>
                <p className="text-sm text-[#6B6577]">
                  Date limite :{" "}
                  <strong className="text-[#2A1650]">
                    {siteConfig.dates.applicationDeadlineLabel}
                  </strong>{" "}
                  · Bootcamp :{" "}
                  <strong className="text-[#2A1650]">
                    {siteConfig.dates.bootcampDatesLabel}
                  </strong>
                </p>
              </div>

              <ApplicationWizard
                focusFellow={focusFellow}
                turnstileSiteKey={turnstileSiteKey}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
