"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface InfoDrawerProps {
  triggerLabel: string;
  title: string;
  children: React.ReactNode;
  variant?: "light" | "dark";
  triggerClassName?: string;
}

/**
 * Panneau latéral (ordinateur) ou tiroir bas (mobile) accessible :
 * piège du focus, fermeture Échap / clic extérieur / bouton,
 * contenu présent dans le HTML initial sans appel réseau.
 */
export function InfoDrawer({
  triggerLabel,
  title,
  children,
  variant = "light",
  triggerClassName,
}: InfoDrawerProps) {
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 0);

    const getFocusable = () => {
      if (!panelRef.current) return [];
      return Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])"
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const close = () => {
      setOpen(false);
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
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

  const isDark = variant === "dark";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98]",
          isDark
            ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
            : "border-[#DDD2F2] bg-white text-[#6F42B8] hover:border-[#6F42B8] hover:bg-[#F6F4FA]",
          triggerClassName
        )}
      >
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{triggerLabel}</span>
      </button>

      {/* Fond sombre cliquable */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => {
            setOpen(false);
            window.setTimeout(() => triggerRef.current?.focus(), 0);
          }}
          className="fixed inset-0 z-50 bg-[#1B0D36]/55 backdrop-blur-[2px]"
        />
      )}

      {/* Tiroir conservé dans le HTML initial et masqué sans débordement tant qu'il est fermé */}
      <div
        id={drawerId}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        className={cn(
          "cig-info-drawer fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-[20px] border-t border-[#E6DDF5] bg-white text-[#2A1650] shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:w-full md:max-w-lg md:max-h-none md:rounded-none md:border-l md:border-t-0 transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          open
            ? "visible opacity-100 translate-y-0 md:translate-x-0"
            : "invisible pointer-events-none opacity-0 translate-y-6 md:translate-y-0 md:translate-x-6"
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#EFEAF7] px-5 py-4">
          <h3 id={titleId} className="font-serif text-lg font-semibold text-[#2A1650]">
            {title}
          </h3>
          <button
            ref={closeBtnRef}
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setOpen(false);
              window.setTimeout(() => triggerRef.current?.focus(), 0);
            }}
            aria-label="Fermer le panneau"
            className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#E5DFF0] px-3 text-sm font-medium text-[#2A1650] hover:bg-[#F6F4FA] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Fermer</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </>
  );
}
