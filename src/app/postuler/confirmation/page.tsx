import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck2, CheckCircle2, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Candidature enregistrée",
  description:
    "Confirmation de réception de votre candidature à Campus Innovation Group.",
  robots: { index: false, follow: false },
};

export default function ApplicationConfirmationPage() {
  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F4FA]">
      <header className="border-b border-[#E6DDF5] bg-white pt-[env(safe-area-inset-top)]">
        <a
          href="#contenu-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#6F42B8] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
        >
          Aller au contenu principal
        </a>
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            aria-label="Campus Innovation Group — Accueil"
            className="inline-flex min-h-[44px] items-center rounded-lg px-1"
          >
            <BrandLogo variant="color" layout="horizontal" />
          </Link>
        </div>
      </header>

      <main
        id="contenu-principal"
        className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6"
      >
        <div className="w-full max-w-xl rounded-[20px] border border-[#E6DDF5] bg-white p-6 sm:p-10 shadow-[0_10px_32px_-14px_rgba(42,22,80,0.12)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#065F46]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1 className="mt-5 font-serif text-[clamp(1.5rem,2.2vw+0.8rem,1.9rem)] font-semibold text-[#2A1650]">
            Merci pour votre candidature
          </h1>
          <p className="mt-3 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
            Votre dossier a bien été enregistré auprès de l&apos;équipe{" "}
            <strong className="text-[#2A1650]">Campus Innovation Group</strong>.
            Un e-mail de confirmation automatique vient d&apos;être envoyé à
            l&apos;adresse indiquée (pensez à vérifier vos courriers
            indésirables si besoin).
          </p>

          <div className="mt-6 rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#2A1650]">
              <CalendarCheck2 className="h-4 w-4 text-[#6F42B8]" aria-hidden="true" />
              <span>Dates clés à retenir</span>
            </div>
            <ul className="space-y-2 text-sm text-[#6B6577]">
              <li>
                <strong className="text-[#2A1650]">
                  Au plus tard le {siteConfig.dates.selectionResultsLabel} :
                </strong>{" "}
                réponse de sélection envoyée par e-mail.
              </li>
              <li>
                <strong className="text-[#2A1650]">
                  Avant le {siteConfig.dates.participantConfirmationLabel} :
                </strong>{" "}
                confirmation de votre participation.
              </li>
              <li>
                <strong className="text-[#2A1650]">
                  {siteConfig.dates.bootcampDatesLabel} :
                </strong>{" "}
                bootcamp de 3 jours à l&apos;ENEAM.
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-[#EFEAF7] px-4 py-3 text-xs sm:text-sm text-[#6B6577]">
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="h-4 w-4 shrink-0 text-[#6F42B8]" aria-hidden="true" />
              <span className="min-w-0">
                Contact :{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex min-h-[44px] items-center break-all font-medium text-[#6F42B8] underline"
                >
                  {siteConfig.contact.email}
                </a>
              </span>
            </div>
            <p className="min-w-0">
              Site officiel :{" "}
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center break-all font-medium text-[#2A1650] underline"
              >
                {siteConfig.url}
              </Link>
            </p>
          </div>

          <div className="mt-8">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/">Retourner à l&apos;accueil</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
