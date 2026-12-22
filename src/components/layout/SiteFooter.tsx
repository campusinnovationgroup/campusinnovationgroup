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
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    id: "participer",
    label: "Participer",
    links: [
      { label: "Postuler", href: "/postuler" },
      { label: "Fellows", href: "/postuler?profil=fellow" },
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
  const [contactOpen, setContactOpen] = useState(false);
  const baseId = useId();

  const toggleGroup = (id: FooterGroupKey) => {
    setOpenGroup((prev) => (prev === id ? null : id));
  };

  const studentPhone = siteConfig.contact.phones[0];
  const partnerPhone = siteConfig.contact.phones[1];

  return (
    <footer className="overflow-x-clip bg-[#2A1650] text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-3 pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:py-4">
        <div className="grid gap-2 md:grid-cols-12 md:items-start md:gap-4">
          {/* Ligne 1 mobile / Colonne 1 ordinateur : Logo + description courte */}
          <div className="min-w-0 md:col-span-3 space-y-0.5">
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

          {/* Ligne 2 mobile (3 accordéons sur une ligne) / Colonnes 2-3 ordinateur */}
          <div className="md:col-span-5 grid grid-cols-3 gap-2 md:gap-3">
            {FOOTER_GROUPS.map((group) => {
              const isOpen = openGroup === group.id;
              const panelId = `${baseId}-footer-${group.id}`;
              return (
                <div key={group.id} className="min-w-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(group.id)}
                    className="md:hidden flex h-11 min-h-[44px] min-w-[44px] w-full items-center justify-between gap-1 rounded-[10px] border border-white/15 bg-white/[0.06] px-2 text-left text-xs font-medium text-white cursor-pointer"
                  >
                    <span className="truncate">{group.label}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 text-[#E5C178] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  <div
                    id={panelId}
                    className={cn(
                      "cig-footer-accordion-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:grid-rows-[1fr]",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div
                      className={cn(
                        "cig-footer-accordion-inner overflow-hidden transition-opacity duration-200 md:visible md:opacity-100",
                        isOpen ? "visible opacity-100 pt-2" : "invisible opacity-0 md:pt-0"
                      )}
                    >
                      <h2 className="hidden md:block font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
                        {group.label}
                      </h2>
                      <ul className="mt-1 flex flex-col gap-2 md:flex-row md:flex-wrap text-xs text-white/85">
                        {group.links.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center rounded px-1 hover:text-white hover:underline underline-offset-4"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ligne 3 mobile : 3 boutons ronds 44x44 + panneau Contact dépliable / Colonne 4 ordinateur */}
          <div className="min-w-0 md:col-span-4 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 md:hidden">
              <div className="flex items-center gap-2.5">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  aria-label="E-mail"
                  title="E-mail"
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setContactOpen(true);
                  }}
                  className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#E5C178] hover:bg-white/20"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </a>

                {studentPhone && (
                  <a
                    href={studentPhone.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={studentPhone.audienceLabel}
                    title={studentPhone.audienceLabel}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setContactOpen(true);
                    }}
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
                    aria-label={partnerPhone.audienceLabel}
                    title={partnerPhone.audienceLabel}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setContactOpen(true);
                    }}
                    className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#E5C178] hover:bg-white/20"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>

              <button
                type="button"
                aria-expanded={contactOpen}
                aria-controls={`${baseId}-contact-details`}
                onClick={() => setContactOpen((v) => !v)}
                className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 text-xs font-medium text-white cursor-pointer"
              >
                <span>Contact</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-3.5 w-3.5 text-[#E5C178] transition-transform duration-300",
                    contactOpen && "rotate-180"
                  )}
                />
              </button>
            </div>

            <div
              id={`${baseId}-contact-details`}
              className={cn(
                "cig-footer-accordion-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:grid-rows-[1fr]",
                contactOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              )}
            >
              <div
                className={cn(
                  "cig-footer-accordion-inner overflow-hidden transition-opacity duration-200 md:visible md:opacity-100",
                  contactOpen ? "visible opacity-100 pt-1.5" : "invisible opacity-0 md:pt-0"
                )}
              >
                <h2 className="hidden md:block font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C178]">
                  Contact
                </h2>
                <ul className="mt-1 flex flex-col gap-2 md:flex-row md:flex-wrap text-xs text-white/85">
                  <li>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 hover:text-white hover:underline break-all"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#E5C178]" aria-hidden="true" />
                      <span>{siteConfig.contact.email}</span>
                    </a>
                  </li>
                  {siteConfig.contact.phones.map((phone) => (
                    <li key={phone.label}>
                      <a
                        href={phone.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 hover:text-white hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#E5C178]" aria-hidden="true" />
                        <span>
                          <span className="text-[#E5C178] font-medium">
                            {phone.audienceLabel}
                          </span>{" "}
                          · {phone.label}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Ligne 4 : mention légale 11 px + Réduire les animations */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2">
          <p className="min-w-0 flex-1 text-[11px] leading-tight text-white/75">
            © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
          </p>
          <div className="shrink-0">
            <ReducedMotionToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
