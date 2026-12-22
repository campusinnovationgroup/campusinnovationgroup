"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/Logo";
import { Collapsible } from "@/components/ui/Collapsible";
import { ReducedMotionToggle } from "@/components/motion/ReducedMotionToggle";
import { MotionReveal } from "@/components/motion/MotionReveal";

export function SiteFooter() {
  return (
    <footer className="overflow-x-clip bg-[#2A1650] text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:py-16">
        <div className="grid gap-4 md:gap-8 lg:grid-cols-12">
          <MotionReveal className="min-w-0 lg:col-span-4 space-y-2 md:space-y-3.5">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="Campus Innovation Group — Accueil"
            >
              <BrandLogo variant="white" layout="horizontal" traceOnView />
            </Link>
            <p className="max-w-[70ch] text-xs sm:text-sm leading-snug sm:leading-relaxed text-white/80">
              Initiative d&apos;innovation universitaire au Bénin reliant les talents
              académiques aux problèmes réels des organisations, de la phase pilote
              à la création d&apos;entreprises durables.
            </p>
            <p className="hidden md:inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-white/90">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A243]"
                aria-hidden="true"
              />
              <span>
                Phase pilote menée avec l&apos;accord de la Direction de
                l&apos;ENEAM
              </span>
            </p>
          </MotionReveal>

          <div className="grid gap-2 md:gap-6 md:grid-cols-3 lg:col-span-5">
            <MotionReveal delay={0.05} className="min-w-0">
              <Collapsible
                label="Programme"
                mobileOnly
                variant="dark"
                triggerClassName="px-4 py-2.5"
                contentClassName="pt-2 md:pt-0"
              >
                <div className="space-y-2.5">
                  <h2 className="hidden md:block font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
                    Programme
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
                        href="/#domaines"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                      >
                        Domaines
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
              </Collapsible>
            </MotionReveal>

            <MotionReveal delay={0.1} className="min-w-0">
              <Collapsible
                label="Participer"
                mobileOnly
                variant="dark"
                triggerClassName="px-4 py-2.5"
                contentClassName="pt-2 md:pt-0"
              >
                <div className="space-y-2.5">
                  <h2 className="hidden md:block font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
                    Participer
                  </h2>
                  <ul className="space-y-2 text-sm text-white/85">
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
                        href="/postuler?profil=fellow"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                      >
                        Devenir Fellow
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
                  </ul>
                </div>
              </Collapsible>
            </MotionReveal>

            <MotionReveal delay={0.15} className="min-w-0">
              <Collapsible
                label="Légal"
                mobileOnly
                variant="dark"
                triggerClassName="px-4 py-2.5"
                contentClassName="pt-2 md:pt-0"
              >
                <div className="space-y-2.5">
                  <h2 className="hidden md:block font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
                    Légal
                  </h2>
                  <ul className="space-y-2 text-sm text-white/85">
                    <li>
                      <Link
                        href="/mentions-legales"
                        className="inline-flex min-h-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                      >
                        Mentions légales
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/confidentialite"
                        className="inline-flex min-h-[44px] items-center py-2 hover:text-white hover:underline underline-offset-4"
                      >
                        Politique de confidentialité
                      </Link>
                    </li>
                  </ul>
                </div>
              </Collapsible>
            </MotionReveal>
          </div>

          <MotionReveal delay={0.18} className="min-w-0 lg:col-span-3 space-y-1.5 md:space-y-2.5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
              Contact &amp; Réseaux
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-white/85">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex min-h-[44px] max-w-full items-center gap-2 py-1 hover:text-white hover:underline underline-offset-4"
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
                  className="flex flex-wrap items-center gap-2"
                >
                  <a
                    href={phone.href}
                    className="inline-flex min-h-[44px] items-center gap-2 py-1 hover:text-white hover:underline underline-offset-4"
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
                    className="inline-flex min-h-[44px] min-w-[44px] items-center px-2 py-1 text-xs text-[#E5C178] hover:underline underline-offset-4"
                  >
                    WhatsApp
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-white/70">{siteConfig.contact.location}</p>
          </MotionReveal>
        </div>

        {/* Fine ligne or qui se dessine au-dessus du bas de page */}
        <div className="mt-5 md:mt-8 overflow-hidden pt-1">
          <MotionReveal
            variant="growX"
            className="h-px w-full origin-left bg-gradient-to-r from-[#D4A243]/70 via-white/20 to-transparent"
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 max-w-[70ch]">
            © {new Date().getFullYear()} Campus Innovation Group (CIG).{" "}
            {siteConfig.legalStatusNote}
          </p>
          <div className="shrink-0">
            <ReducedMotionToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
