"use client";

import React, {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Info, X } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

interface InfoDrawerProps {
  triggerLabel: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: "light" | "dark";
  triggerVariant?: "pill" | "link";
  triggerClassName?: string;
}

/**
 * Panneau latéral (ordinateur) ou tiroir bas (mobile) rendu via createPortal
 * dans document.body pour échapper à tout transform/clipping parent, tout en
 * gardant son contenu dans le HTML SSR initial (SEO et sans-JS).
 */
export function InfoDrawer({
  triggerLabel,
  eyebrow = "En détail",
  title,
  children,
  footer,
  variant = "light",
  triggerVariant = "pill",
  triggerClassName,
}: InfoDrawerProps) {
  const [open, setOpen] = useState(false);
  const { isReduced } = useMotionPreferences();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const drawerId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    const getFocusable = () => {
      if (!panelRef.current) return [];
      return Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])"
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const closeDrawer = () => {
      setOpen(false);
      window.setTimeout(() => triggerRef.current?.focus(), 40);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        event.preventDefault();
        const active = document.activeElement as HTMLElement | null;
        const idx = active ? focusable.indexOf(active) : -1;
        const nextIdx = event.shiftKey
          ? idx <= 0
            ? focusable.length - 1
            : idx - 1
          : idx >= focusable.length - 1
            ? 0
            : idx + 1;
        focusable[nextIdx]?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const closeFromButton = () => {
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 40);
  };

  const isDark = variant === "dark";

  const overlayAndPanel = (
    <>
      {/* Voile d'arrière-plan cliquable couvrant toute la fenêtre */}
      <div
        aria-hidden="true"
        onClick={closeFromButton}
        className={cn(
          "fixed inset-0 z-[70] bg-[#1B0D36]/60 backdrop-blur-[2px] transition-opacity ease-out",
          isReduced ? "duration-150" : "duration-300",
          open
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none"
        )}
      />

      {/* Panneau latéral droit (desktop) ou tiroir bas plein viewport (mobile) */}
      <div
        id={drawerId}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        inert={isClient && !open ? true : undefined}
        className={cn(
          "cig-info-drawer fixed inset-x-0 bottom-0 z-[80] flex max-h-[88dvh] w-full flex-col rounded-t-[24px] border-t border-[#E6DDF5] bg-white text-[#2A1650] shadow-[0_-18px_50px_-12px_rgba(27,13,54,0.35)] md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:max-w-[520px] md:rounded-none md:rounded-l-[24px] md:border-l md:border-t-0 md:shadow-[-18px_0_50px_-12px_rgba(27,13,54,0.3)] transition-[opacity,visibility] duration-150",
          open
            ? "visible opacity-100 pointer-events-auto"
            : "invisible opacity-0 pointer-events-none"
        )}
      >
        {/* Poignée visuelle mobile */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
          <span className="h-1.5 w-11 rounded-full bg-[#DED4F2]" />
        </div>

        {/* En-tête du tiroir */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EFEAF7] bg-[#FBF9FE] px-5 py-4 md:rounded-tl-[24px] sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              {eyebrow}
            </p>
            <h3
              id={titleId}
              className="mt-0.5 font-serif text-lg sm:text-xl font-semibold leading-snug text-[#2A1650]"
            >
              {title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={closeFromButton}
            aria-label="Fermer le panneau"
            className="inline-flex h-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E5DFF0] bg-white px-3.5 text-xs sm:text-sm font-medium text-[#2A1650] shadow-xs transition-colors hover:border-[#6F42B8] hover:bg-[#F6F4FA] cursor-pointer active:scale-[0.98]"
          >
            <X className="h-4 w-4 shrink-0 text-[#6F42B8]" aria-hidden="true" />
            <span>Fermer</span>
          </button>
        </div>

        {/* Contenu défilant */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {children}
        </div>

        {/* Pied d'action optionnel toujours visible */}
        {footer && (
          <div className="border-t border-[#EFEAF7] bg-[#FBF9FE] px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
        className={cn(
          triggerVariant === "link"
            ? isDark
              ? "inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-1 text-xs sm:text-sm font-medium text-[#E5C178] underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
              : "inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-1 text-xs sm:text-sm font-medium text-[#6F42B8] underline underline-offset-4 transition-colors hover:text-[#2A1650] cursor-pointer"
            : cn(
                "inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98]",
                isDark
                  ? "border-[#E5C178]/45 bg-white/10 text-white hover:border-[#E5C178] hover:bg-white/18"
                  : "border-[#DDD2F2] bg-white text-[#6F42B8] hover:border-[#6F42B8] hover:bg-[#F6F4FA]"
              ),
          triggerClassName
        )}
      >
        {triggerVariant === "pill" && (
          <Info
            className={cn(
              "h-4 w-4 shrink-0",
              isDark ? "text-[#E5C178]" : "text-[#6F42B8]"
            )}
            aria-hidden="true"
          />
        )}
        <span>{triggerLabel}</span>
        <ChevronRight
          className={cn(
            "h-3.5 w-3.5 shrink-0 opacity-75",
            isDark ? "text-[#E5C178]" : "text-[#6F42B8]"
          )}
          aria-hidden="true"
        />
      </button>

      {isClient ? createPortal(overlayAndPanel, document.body) : overlayAndPanel}
    </>
  );
}
