"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_DISTANCE, MOTION_EASE } from "@/lib/motion";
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
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const { effectiveMode, isReduced, isMobile, isTouchDevice } =
    useMotionPreferences();

  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });

  const headerRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);

      if (mobileOpen || effectiveMode === "off") {
        setHiddenOnScroll(false);
        lastScrollYRef.current = currentY;
        return;
      }

      // Ne masque jamais l'en-tête si un élément interne a le focus clavier
      const activeInHeader = headerRef.current?.contains(document.activeElement);
      if (activeInHeader) {
        setHiddenOnScroll(false);
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      if (currentY <= 80) {
        setHiddenOnScroll(false);
      } else if (delta > 8 && currentY > 120) {
        setHiddenOnScroll(true);
      } else if (delta < -6) {
        setHiddenOnScroll(false);
      }
      lastScrollYRef.current = currentY;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen, effectiveMode]);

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

  const enableMagnetic =
    effectiveMode === "full" && !isMobile && !isTouchDevice;

  const handleMagneticMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enableMagnetic) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const maxPx = MOTION_DISTANCE.magneticMax;
    setMagnet({
      x: Math.max(-maxPx, Math.min(maxPx, relX * maxPx)),
      y: Math.max(-maxPx, Math.min(maxPx, relY * maxPx)),
    });
  };

  const resetMagnet = () => {
    if (magnet.x !== 0 || magnet.y !== 0) {
      setMagnet({ x: 0, y: 0 });
    }
  };

  const transparentTop = isHome && !scrolled && !mobileOpen;

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,box-shadow,transform] duration-[250ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
        transparentTop
          ? "border-b border-transparent bg-transparent"
          : "border-b border-[#EFEAF7] bg-white/95 backdrop-blur-sm shadow-[0_6px_24px_-8px_rgba(42,22,80,0.12)]",
        hiddenOnScroll && !mobileOpen ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <a
        href="#contenu-principal"
        tabIndex={0}
        onFocus={() => setHiddenOnScroll(false)}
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
          className="hidden lg:flex items-center gap-3"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="cig-nav-link inline-flex min-h-[44px] items-center rounded-[10px] px-2.5 text-sm font-medium text-[#2A1650]/85 transition-colors hover:text-[#6F42B8]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <div
            onPointerMove={handleMagneticMove}
            onPointerLeave={resetMagnet}
            style={
              enableMagnetic
                ? {
                    transform: `translate3d(${magnet.x.toFixed(1)}px, ${magnet.y.toFixed(1)}px, 0)`,
                    transition: "transform 180ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }
                : undefined
            }
          >
            <Button
              asChild
              size="sm"
              className={cn(
                "px-3.5 sm:px-5",
                effectiveMode === "full" && "cig-cta-pulse"
              )}
            >
              <Link href="/postuler">Postuler</Link>
            </Button>
          </div>

          <button
            ref={toggleBtnRef}
            type="button"
            className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#E5DFF0] bg-white/80 text-[#2A1650] transition-transform duration-150 hover:bg-[#F6F4FA] active:scale-[0.98] lg:hidden cursor-pointer"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => {
              setHiddenOnScroll(false);
              setMobileOpen((prev) => !prev);
            }}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <m.div
            id="mobile-navigation-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu mobile"
            initial={
              isReduced
                ? { opacity: 0 }
                : {
                    clipPath: "circle(0% at calc(100% - 2.25rem) 2rem)",
                    opacity: 0.96,
                  }
            }
            animate={
              isReduced
                ? { opacity: 1, transition: { duration: 0.14 } }
                : {
                    clipPath: "circle(150% at calc(100% - 2.25rem) 2rem)",
                    opacity: 1,
                    transition: { duration: 0.36, ease: MOTION_EASE.enter },
                  }
            }
            exit={
              isReduced
                ? { opacity: 0, transition: { duration: 0.12 } }
                : {
                    clipPath: "circle(0% at calc(100% - 2.25rem) 2rem)",
                    opacity: 0,
                    transition: { duration: 0.24, ease: MOTION_EASE.exit },
                  }
            }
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
                  className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#E5DFF0] px-3 text-sm font-medium text-[#2A1650] hover:bg-[#F6F4FA] active:scale-[0.98] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Fermer</span>
                </button>
              </div>

              <nav aria-label="Liens de section" className="flex flex-col gap-2">
                {NAV_LINKS.map((item, idx) => (
                  <m.div
                    key={item.href}
                    initial={isReduced ? false : { opacity: 0, x: -12 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      transition: {
                        duration: isReduced ? 0.12 : 0.28,
                        delay: isReduced ? 0 : idx * 0.055,
                        ease: MOTION_EASE.enter,
                      },
                    }}
                  >
                    <Link
                      href={item.href}
                      tabIndex={0}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex min-h-[48px] w-full items-center rounded-[12px] px-4 py-3 text-lg font-medium text-[#2A1650] transition-colors hover:bg-[#F6F4FA] hover:text-[#6F42B8] active:scale-[0.98]"
                    >
                      {item.label}
                    </Link>
                  </m.div>
                ))}
              </nav>
            </div>

            <div className="border-t border-[#EFEAF7] pt-5">
              <Button asChild size="lg" className="w-full">
                <Link
                  href="/postuler"
                  tabIndex={0}
                  onClick={() => setMobileOpen(false)}
                >
                  Postuler au bootcamp
                </Link>
              </Button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
