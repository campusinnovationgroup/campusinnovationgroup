import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/Logo";
import { ReducedMotionToggle } from "@/components/motion/ReducedMotionToggle";

const FOOTER_LINKS = [
  { label: "Notre histoire", href: "/histoire" },
  { label: "Programme", href: "/programme" },
  { label: "Mentors", href: "/mentors" },
  { label: "Partenaires", href: "/partenaires" },
  { label: "FAQ", href: "/faq" },
  { label: "Postuler", href: "/postuler" },
] as const;

export function SiteFooter() {
  const studentPhone = siteConfig.contact.phones[0];
  const partnerPhone = siteConfig.contact.phones[1];

  const linkCls =
    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center py-1 text-white underline-offset-4 transition-colors hover:text-[#FEF3C7] hover:underline focus-visible:text-[#FEF3C7] focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <footer className="overflow-x-clip bg-[#6F42B8] text-white">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] space-y-2">
        {/* Ligne 1 : logo + action animations + phrase courte */}
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[44px] min-w-[44px] items-center py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="Campus Innovation Group — Accueil"
            >
              <BrandLogo variant="white" layout="horizontal" />
            </Link>
            <ReducedMotionToggle />
          </div>
          <p className="text-[11px] sm:text-xs leading-tight text-white">
            {siteConfig.footerDescription}
          </p>
        </div>

        {/* Ligne 2 : liens texte navigation */}
        <nav
          aria-label="Navigation pied de page"
          className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] leading-tight"
        >
          {FOOTER_LINKS.map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              className={linkCls}
            >
              {idx > 0 && (
                <span aria-hidden="true" className="mr-1.5 text-white/55 select-none">
                  ·
                </span>
              )}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Ligne 3 : contacts en liens texte (sans numéros en clair) */}
        <nav
          aria-label="Contacts directs"
          className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs leading-tight"
        >
          <a href={`mailto:${siteConfig.contact.email}`} className={linkCls}>
            {siteConfig.contact.email}
          </a>
          {studentPhone && (
            <a
              href={studentPhone.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkCls}
            >
              <span aria-hidden="true" className="mr-1.5 text-white/55 select-none">
                ·
              </span>
              <span>WhatsApp étudiants</span>
            </a>
          )}
          {partnerPhone && (
            <a
              href={partnerPhone.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkCls}
            >
              <span aria-hidden="true" className="mr-1.5 text-white/55 select-none">
                ·
              </span>
              <span>WhatsApp entreprises et partenaires</span>
            </a>
          )}
        </nav>

        {/* Ligne 4 & 5 : liens légaux 13 px + mention courte */}
        <div className="flex flex-col gap-1 border-t border-white/25 pt-1 md:flex-row md:items-center md:justify-between">
          <nav
            aria-label="Informations légales"
            className="flex flex-wrap items-center gap-2 text-[13px] leading-tight"
          >
            <Link href="/mentions-legales" className={linkCls}>
              Mentions légales
            </Link>
            <Link href="/confidentialite" className={linkCls}>
              <span aria-hidden="true" className="mr-1.5 text-white/55 select-none">
                ·
              </span>
              <span>Politique de confidentialité</span>
            </Link>
          </nav>

          <p className="text-[11px] leading-tight text-white">
            © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
          </p>
        </div>
      </div>
    </footer>
  );
}
