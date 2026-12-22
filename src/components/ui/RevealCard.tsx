"use client";

import React, { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface RevealCardProps {
  id: string;
  short: string;
  detail: string;
  icon: React.ReactNode;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  variant?: "light" | "dark" | "purple";
  className?: string;
}

/**
 * Carte interactive à révélation accessible :
 * affiche icône + mot-clé + indice « + » ; révèle le détail en douceur (350 ms)
 * au toucher/clic, au clavier (Entrée/Espace) ou au survol souris (1 seul ouvert à la fois).
 */
export function RevealCard({
  short,
  detail,
  icon,
  open,
  onOpen,
  onClose,
  variant = "light",
  className,
}: RevealCardProps) {
  const panelId = useId();
  const [openedBy, setOpenedBy] = useState<"none" | "hover" | "click">("none");

  const handleClick = () => {
    if (open && openedBy === "hover") {
      // Sur ordinateur, un clic après survol verrouille l'ouverture au lieu de refermer immédiatement
      setOpenedBy("click");
      onOpen();
      return;
    }

    if (open) {
      setOpenedBy("none");
      onClose();
    } else {
      setOpenedBy("click");
      onOpen();
    }
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && !open) {
      setOpenedBy("hover");
      onOpen();
    }
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && open && openedBy === "hover") {
      setOpenedBy("none");
      onClose();
    }
  };

  const isDark = variant === "dark";

  return (
    <div
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "min-w-0 rounded-[14px] border transition-[border-color,background-color,box-shadow] duration-200",
        isDark
          ? open
            ? "border-[#E5C178]/55 bg-white/[0.1]"
            : "border-white/15 bg-white/[0.05] hover:border-white/30"
          : open
            ? "border-[#6F42B8] bg-[#FBF9FE] shadow-[0_8px_24px_-12px_rgba(111,66,184,0.28)]"
            : "border-[#E6DDF5] bg-white hover:border-[#6F42B8]/55",
        className
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={handleClick}
        className="flex min-h-[44px] w-full items-center justify-between gap-2.5 p-3 text-left cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8] rounded-[14px]"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]",
              isDark
                ? "bg-[#D4A243]/20 text-[#E5C178]"
                : "bg-[#F6F4FA] text-[#6F42B8]"
            )}
          >
            {icon}
          </span>
          <span
            className={cn(
              "min-w-0 break-words font-serif text-sm sm:text-[15px] font-semibold leading-tight",
              isDark ? "text-white" : "text-[#2A1650]"
            )}
          >
            {short}
          </span>
        </span>

        <span
          aria-hidden="true"
          className={cn(
            "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            isDark
              ? "bg-white/10 text-[#E5C178]"
              : "bg-[#F6F4FA] text-[#6F42B8]",
            open ? "rotate-45" : "rotate-0"
          )}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </button>

      <div
        id={panelId}
        data-open={open ? "true" : "false"}
        aria-hidden={!open}
        className={cn(
          "cig-collapsible-panel grid transition-[grid-template-rows] duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div
          className={cn(
            "cig-collapsible-inner overflow-hidden transition-[opacity,transform] duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
            open
              ? "visible opacity-100 translate-y-0"
              : "invisible opacity-0 -translate-y-1"
          )}
        >
          <p
            className={cn(
              "px-3.5 pb-3.5 pt-0.5 text-xs sm:text-sm leading-relaxed",
              isDark ? "text-white/85" : "text-[#6B6577]"
            )}
          >
            {detail}
          </p>
        </div>
      </div>
    </div>
  );
}
