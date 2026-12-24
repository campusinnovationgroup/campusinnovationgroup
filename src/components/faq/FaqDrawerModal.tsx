"use client";

import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FaqDrawerModalProps {
  open: boolean;
  onClose: () => void;
  returnFocusTo?: HTMLElement | null;
}

export function FaqDrawerModal({
  open,
  onClose,
  returnFocusTo,
}: FaqDrawerModalProps) {
  const { isReduced } = useMotionPreferences();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const swipeStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const getFocusable = (): HTMLElement[] => {
      if (!panelRef.current) return [];
      return Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])"
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const handleClose = () => {
      onClose();
      window.setTimeout(() => {
        returnFocusTo?.focus();
      }, 30);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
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
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, returnFocusTo]);

  if (typeof document === "undefined" || !open) {
    return null;
  }

  const handleCloseClick = () => {
    onClose();
    window.setTimeout(() => {
      returnFocusTo?.focus();
    }, 30);
  };

  return createPortal(
    <>
      <div
        aria-hidden="true"
        onClick={handleCloseClick}
        className={cn(
          "fixed inset-0 z-[70] bg-[#1B0D36]/60 backdrop-blur-[2px]",
          isReduced
            ? "transition-opacity duration-150"
            : "transition-opacity duration-200"
        )}
      />

      <div
        id="faq-drawer-dialog"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onTouchStart={(e) => {
          swipeStartYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          const startY = swipeStartYRef.current;
          const endY = e.changedTouches[0]?.clientY;
          swipeStartYRef.current = null;
          if (
            typeof startY === "number" &&
            typeof endY === "number" &&
            endY - startY > 70
          ) {
            handleCloseClick();
          }
        }}
        className={cn(
          "fixed inset-x-0 bottom-0 z-[80] flex max-h-[85svh] w-full flex-col rounded-t-[24px] border-t border-[#E6DDF5] bg-white text-[#2A1650] shadow-[0_-18px_50px_-12px_rgba(27,13,54,0.35)] md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[480px] md:max-w-[480px] md:rounded-none md:rounded-l-[24px] md:border-l md:border-t-0 md:shadow-[-18px_0_50px_-12px_rgba(27,13,54,0.3)]",
          isReduced
            ? "transition-opacity duration-150"
            : "animate-[cigPanelIn_240ms_cubic-bezier(0.16,1,0.3,1)]"
        )}
      >
        {/* Poignée visuelle mobile (glissement vers le bas pour fermer) */}
        <div
          className="flex justify-center pt-2.5 pb-1 md:hidden"
          aria-hidden="true"
        >
          <span className="h-1.5 w-11 rounded-full bg-[#DED4F2]" />
        </div>

        <div className="flex items-start justify-between gap-4 border-b border-[#EFEAF7] bg-[#FBF9FE] px-5 py-4 md:rounded-tl-[24px] sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#78520E]">
              Questions fréquentes
            </p>
            <h2
              id={titleId}
              className="mt-0.5 font-serif text-lg sm:text-xl font-semibold text-[#2A1650]"
            >
              Tout savoir avant de postuler
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseClick}
            aria-label="Fermer la FAQ"
            className="inline-flex h-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E5DFF0] bg-white px-3.5 text-xs sm:text-sm font-medium text-[#2A1650] shadow-xs transition-colors hover:border-[#6F42B8] hover:bg-[#F6F4FA] cursor-pointer"
          >
            <X className="h-4 w-4 shrink-0 text-[#6F42B8]" aria-hidden="true" />
            <span>Fermer</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain bg-[#F6F4FA]/40 px-4 py-4 sm:px-6 sm:py-5">
          <FaqAccordion />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EFEAF7] bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
          <Button
            asChild
            variant="secondary"
            size="md"
            className="flex-1 sm:flex-none"
          >
            <Link href="/faq" onClick={onClose}>
              <span>Page dédiée</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="md" className="flex-1 sm:flex-none">
            <Link href="/postuler" onClick={onClose}>
              <span>Postuler</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </>,
    document.body
  );
}
