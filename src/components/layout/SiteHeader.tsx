"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#programme", label: "Le programme" },
  { href: "/#bootcamp", label: "Le bootcamp" },
  { href: "/#domaines", label: "Domaines" },
  { href: "/#fellows", label: "Fellows" },
  { href: "/#partenaires", label: "Partenaires" },
  { href: "/#faq", label: "FAQ" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 bg-white/95 backdrop-blur-sm transition-shadow duration-200 border-b border-[#EFEAF7]",
        scrolled && "shadow-[0_6px_24px_-8px_rgba(42,22,80,0.12)]"
      )}
    >
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8]"
          aria-label="Campus Innovation Group — Retour à l'accueil"
        >
          <BrandLogo variant="color" layout="horizontal" />
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#2A1650]/85 transition-colors hover:text-[#6F42B8] py-1"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button asChild size="sm" className="sm:h-10 sm:px-5 sm:text-sm">
            <Link href="/postuler">Postuler</Link>
          </Button>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5DFF0] text-[#2A1650] hover:bg-[#F6F4FA] lg:hidden cursor-pointer"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-0 top-16 z-50 flex flex-col justify-between bg-white px-6 py-8 lg:hidden"
        >
          <nav aria-label="Liens de section" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-[12px] px-4 py-3.5 text-lg font-medium text-[#2A1650] hover:bg-[#F6F4FA] hover:text-[#6F42B8]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-[#EFEAF7] pt-6">
            <Button asChild size="lg" className="w-full">
              <Link href="/postuler" onClick={() => setMobileOpen(false)}>
                Postuler au bootcamp
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
