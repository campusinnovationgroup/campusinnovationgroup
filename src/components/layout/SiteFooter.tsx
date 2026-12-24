"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, Mail, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/Logo";
import { ReducedMotionToggle } from "@/components/motion/ReducedMotionToggle";
import { cn } from "@/lib/utils";

type FooterGroupKey = "programme" | "participer" | "legal";

const FOOTER_GROUPS: ReadonlyArray<{
  id: FooterGroupKey;
  label: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}> = [
  {
    id: "programme",
    label: "Programme",
    links: [
      { label: "Programme", href: "/programme" },
      { label: "Bootcamp", href: "/#bootcamp" },
      { label: "Domaines", href: "/#domaines" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    id: "participer",
    label: "Participer",
    links: [
      { label: "Postuler", href: "/postuler" },
      { label: "Fellows", href: "/programme#fellows" },
      { label: "Partenaires", href: "/partenaires" },
    ],
  },
  {
    id: "legal",
    label: "Légal",
    links: [
      { label: "Mentions légales", href: "/mentions-legales" },
      { label: "Confidentialité", href: "/confidentialite" },
    ],
  },
];

export function SiteFooter() {
  const [openGroup, setOpenGroup] = useState<FooterGroupKey | null>(null);
  const baseId = useId();

  const toggleGroup = (id: FooterGroupKey) => {
    setOpenGroup((prev) => (prev === id ? null : id));
  };

  const studentPhone = siteConfig.contact.phones[0];
  const partnerPhone = siteConfig.contact.phones[1];

  return (
    <footer className="overflow-x-clip bg-[#2A1650] text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-3 pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:py-3">
        <div className="grid gap-2.5 md:grid-cols-2 md:gap-4 lg:grid-cols-[minmax(265px,1.1fr)_1.85fr_auto] lg:items-start lg:gap-5">
          {/* Logo + description courte */}
          <div className="min-w-0 md:col-span-2 lg:col-span-1 space-y-1">
            <Link
              href="/"
              className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="Campus Innovation Group — Accueil"
            >
              <BrandLogo variant="white" layout="horizontal" />
            </Link>
            <p className="max-w-[70ch] text-[11px] leading-tight text-white/80">
              {siteConfig.footerDescription}
            </p>
          </div>

          {/* 3 accordéons sur mobile (boutons sans chevauchement + contenu dessous), 3 colonnes sur md+ */}
          <div className="min-w-0 md:col-span-1 lg:col-span-1">
            <div className="grid grid-cols-3 gap-2 md:hidden">
              {FOOTER_GROUPS.map((group) => {
                const isOpen = openGroup === group.id;
                const panelId = `${baseId}-footer-${group.id}`;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(group.id)}
                    className="flex h-11 min-h-[44px] min-w-0 w-full items-center justify-between gap-1 rounded-[10px] border border-white/15 bg-white/[0.06] px-2 text-left text-xs font-medium text-white cursor-pointer"
                  >
                    <span className="truncate">{group.label}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 text-[#E5C178] transition-transform duration-150",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1.05fr_0.95fr] md:gap-2 lg:gap-3">
              {FOOTER_GROUPS.map((group) => {
                const isOpen = openGroup === group.id;
                const panelId = `${baseId}-footer-${group.id}`;
                return (
                  <div
                    key={group.id}
                    id={panelId}
                    className={cn(
                      "cig-footer-accordion-panel grid transition-[grid-template-rows] duration-150 md:grid-rows-[1fr]",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div
                      className={cn(
                        "cig-footer-accordion-inner min-h-0 overflow-hidden transition-opacity duration-150 md:visible md:opacity-100 md:pointer-events-auto",
                        isOpen
                          ? "visible opacity-100 pt-2.5 md:pt-0"
                          : "invisible pointer-events-none opacity-0 md:pt-0"
                      )}
                    >
                      <h2 className="hidden md:block font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
                        {group.label}
                      </h2>
                      <ul className="mt-1 flex flex-wrap gap-2 text-xs text-white/85">
                        {group.links.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center rounded px-2 hover:text-white hover:underline underline-offset-4"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 boutons ronds (E-mail, WhatsApp étudiants, WhatsApp entreprises) sans numéros en clair + interrupteur animations */}
          <div className="min-w-0 md:col-span-1 lg:col-span-1 flex flex-wrap items-center justify-between gap-2.5 lg:flex-col lg:items-end lg:gap-2">
            <div
              className="flex items-center gap-2.5"
              role="group"
              aria-label="Contacts directs"
            >
              <a
                href={`mailto:${siteConfig.contact.email}`}
                aria-label="E-mail"
                title="E-mail"
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#E5C178] hover:bg-white/20"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>

              {studentPhone && (
                <a
                  href={studentPhone.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp étudiants"
                  title="WhatsApp étudiants"
                  className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#E5C178] hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              {partnerPhone && (
                <a
                  href={partnerPhone.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp entreprises"
                  title="WhatsApp entreprises"
                  className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#E5C178] hover:bg-white/20"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <ReducedMotionToggle />
          </div>
        </div>

        <div className="mt-2 border-t border-white/15 pt-1.5">
          <p className="text-[11px] leading-tight text-white/75">
            © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
          </p>
        </div>
      </div>
    </footer>
  );
}
