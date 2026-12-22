import React from "react";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/Logo";

export function SiteFooter() {
  return (
    <footer className="bg-[#2A1650] text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="min-w-0 md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="Campus Innovation Group — Accueil"
            >
              <BrandLogo variant="white" layout="horizontal" />
            </Link>
            <p className="max-w-[70ch] text-sm leading-relaxed text-white/80">
              Initiative d&apos;innovation universitaire au Bénin reliant les talents
              académiques aux problèmes réels des organisations, de la phase pilote
              à la création d&apos;entreprises durables.
            </p>
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white/90">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A243]"
                aria-hidden="true"
              />
              <span>
                Phase pilote menée avec l&apos;accord de la Direction de
                l&apos;ENEAM
              </span>
            </p>
          </div>

          <div className="min-w-0 md:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
              Navigation
            </h2>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <Link
                  href="/#programme"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                >
                  Le programme
                </Link>
              </li>
              <li>
                <Link
                  href="/#bootcamp"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                >
                  Le bootcamp
                </Link>
              </li>
              <li>
                <Link
                  href="/postuler"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                >
                  Postuler
                </Link>
              </li>
              <li>
                <Link
                  href="/partenaires"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                >
                  Partenaires
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 md:col-span-4 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
              Contact &amp; Informations
            </h2>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex min-h-[44px] max-w-full items-center gap-2 py-2 hover:text-white hover:underline underline-offset-4"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#E5C178]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-all">
                    {siteConfig.contact.email}
                  </span>
                </a>
              </li>
              {siteConfig.contact.phones.map((phone) => (
                <li
                  key={phone.label}
                  className="flex flex-wrap items-center gap-3"
                >
                  <a
                    href={phone.href}
                    className="inline-flex min-h-[44px] items-center gap-2 py-2 hover:text-white hover:underline underline-offset-4"
                  >
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#E5C178]"
                      aria-hidden="true"
                    />
                    <span>{phone.label}</span>
                  </a>
                  <a
                    href={phone.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center px-2 py-2 text-xs text-[#E5C178] hover:underline underline-offset-4"
                  >
                    WhatsApp
                  </a>
                </li>
              ))}
            </ul>
            <p className="pt-2 text-xs text-white/70">
              {siteConfig.contact.location}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 max-w-[70ch]">
            © {new Date().getFullYear()} Campus Innovation Group (CIG).{" "}
            {siteConfig.legalStatusNote}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/mentions-legales"
              className="inline-flex min-h-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
            >
              Mentions légales
            </Link>
            <Link
              href="/confidentialite"
              className="inline-flex min-h-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
            >
              Politique de confidentialité
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
