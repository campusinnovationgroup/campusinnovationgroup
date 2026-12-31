"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { FaqDrawerModal } from "@/components/faq/FaqDrawerModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#programme", label: "Programme" },
  { href: "/#bootcamp", label: "Bootcamp" },
  { href: "/histoire", label: "Notre histoire" },
  { href: "/mentors", label: "Mentors" },
  { href: "/partenaires", label: "Partenaires" },
] as const;

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [faqReturnFocusEl, setFaqReturnFocusEl] =
    useState<HTMLElement | null>(null);

  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const desktopFaqBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ouvre automatiquement le panneau FAQ au chargement sur /#faq ou au clic sur un lien #faq
  useEffect(() => {
    const openFaqIfNeeded = () => {
      setMobileOpen(false);
      const opener =
        window.innerWidth < 1024
          ? toggleBtnRef.current
          : desktopFaqBtnRef.current;
      setFaqReturnFocusEl(opener);
      setFaqOpen(true);
    };

    if (window.location.hash === "#faq") {
      openFaqIfNeeded();
    }

    const onAnchorOpen = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "faq") {
        openFaqIfNeeded();
      }
    };
    window.addEventListener("cig-open-anchor", onAnchorOpen);
    return () => window.removeEventListener("cig-open-anchor", onAnchorOpen);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeDrawerBtnRef.current?.focus();
    }, 0);

    const getFocusableElements = (): HTMLElement[] => {
      if (!drawerRef.current) return [];
      const selector = [
        "a[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        "[tabindex]:not([tabindex='-1'])",
      ].join(", ");
      return Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(selector)
      ).filter((el) => el.offsetParent !== null);
    };

    const closeDrawer = () => {
      setMobileOpen(false);
      window.setTimeout(() => {
        toggleBtnRef.current?.focus();
      }, 0);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key === "Tab") {
        const focusable = getFocusableElements();
        if (focusable.length === 0) return;

        event.preventDefault();
        const active = document.activeElement as HTMLElement | null;
        const currentIndex = active ? focusable.indexOf(active) : -1;

        if (event.shiftKey) {
          const prevIndex =
            currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1;
          focusable[prevIndex].focus();
        } else {
          const nextIndex =
            currentIndex < 0 || currentIndex >= focusable.length - 1
              ? 0
              : currentIndex + 1;
          focusable[nextIndex].focus();
        }
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && drawerRef.current && !drawerRef.current.contains(target)) {
        const focusable = getFocusableElements();
        if (focusable.length > 0) {
          focusable[0].focus();
        }
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        drawerRef.current &&
        !drawerRef.current.contains(target) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(target)
      ) {
        closeDrawer();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen]);

  const openFaqFromDesktop = () => {
    setFaqReturnFocusEl(desktopFaqBtnRef.current);
    setFaqOpen(true);
  };

  const openFaqFromMobileMenu = () => {
    setMobileOpen(false);
    setFaqReturnFocusEl(toggleBtnRef.current);
    setFaqOpen(true);
  };

  const isNavItemActive = (href: string): boolean => {
    if (href === "/histoire") return pathname === "/histoire";
    if (href === "/mentors") return pathname === "/mentors" || pathname.startsWith("/mentors/");
    if (href === "/partenaires") return pathname === "/partenaires";
    if (href === "/#programme") return pathname === "/programme";
    return false;
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b border-[#EFEAF7] bg-white pt-[env(safe-area-inset-top)]",
          scrolled && !mobileOpen && "shadow-xs"
        )}
      >
        <a
          href="#contenu-principal"
          tabIndex={0}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#6F42B8] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
        >
          Aller au contenu principal
        </a>

        <div className="mx-auto flex h-16 sm:h-[72px] max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] min-w-0 items-center rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8]"
            aria-label="Campus Innovation Group — Retour à l'accueil"
          >
            <BrandLogo variant="color" layout="horizontal" />
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-2 xl:gap-3"
          >
            {NAV_LINKS.map((item) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap rounded-[10px] px-2 text-sm font-medium transition-colors hover:text-[#6F42B8] hover:underline underline-offset-4",
                    active
                      ? "text-[#6F42B8] underline decoration-2 underline-offset-8"
                      : "text-[#2A1650]/85"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <button
              ref={desktopFaqBtnRef}
              type="button"
              onClick={openFaqFromDesktop}
              aria-expanded={faqOpen}
              aria-controls="faq-drawer-dialog"
              className={cn(
                "inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap rounded-[10px] px-2.5 text-sm font-medium transition-colors hover:text-[#6F42B8] hover:underline underline-offset-4 cursor-pointer",
                pathname === "/faq" || faqOpen
                  ? "text-[#6F42B8] underline decoration-2 underline-offset-8"
                  : "text-[#2A1650]/85"
              )}
            >
              FAQ
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <Button asChild size="sm" className="px-3.5 sm:px-5">
              <Link href="/postuler">Postuler</Link>
            </Button>

            <button
              ref={toggleBtnRef}
              type="button"
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#E5DFF0] bg-white text-[#2A1650] transition-colors hover:bg-[#F6F4FA] lg:hidden cursor-pointer"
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
      </header>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top))] z-50 flex h-[calc(100dvh-4rem-env(safe-area-inset-top))] flex-col justify-between overflow-y-auto bg-white px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 lg:hidden"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFEAF7] pb-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6577]">
                Navigation
              </span>
              <button
                ref={closeDrawerBtnRef}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  window.setTimeout(() => toggleBtnRef.current?.focus(), 0);
                }}
                aria-label="Fermer le menu mobile"
                className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#E5DFF0] px-3 text-sm font-medium text-[#2A1650] hover:bg-[#F6F4FA] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Fermer</span>
              </button>
            </div>

            <nav aria-label="Liens de section" className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => {
                const active = isNavItemActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    tabIndex={0}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "inline-flex min-h-[48px] w-full items-center rounded-[12px] px-4 py-3 text-lg font-medium transition-colors hover:bg-[#F6F4FA] hover:text-[#6F42B8]",
                      active
                        ? "bg-[#F6F4FA] text-[#6F42B8] underline decoration-2 underline-offset-4"
                        : "text-[#2A1650]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={openFaqFromMobileMenu}
                className={cn(
                  "inline-flex min-h-[48px] w-full items-center rounded-[12px] px-4 py-3 text-left text-lg font-medium transition-colors hover:bg-[#F6F4FA] hover:text-[#6F42B8] cursor-pointer",
                  pathname === "/faq"
                    ? "bg-[#F6F4FA] text-[#6F42B8] underline underline-offset-4"
                    : "text-[#2A1650]"
                )}
              >
                FAQ
              </button>
            </nav>
          </div>

          <div className="border-t border-[#EFEAF7] pt-5">
            <Button asChild size="lg" className="w-full">
              <Link
                href="/postuler"
                tabIndex={0}
                onClick={() => setMobileOpen(false)}
              >
                Postuler
              </Link>
            </Button>
          </div>
        </div>
      )}

      <FaqDrawerModal
        open={faqOpen}
        onClose={() => setFaqOpen(false)}
        returnFocusTo={faqReturnFocusEl}
      />
    </>
  );
}
