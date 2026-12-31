"use client";

import React, { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

interface CollapsibleProps {
  label: string;
  closedLabel?: string;
  openLabel?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Si true, l'accordéon est replié sur mobile (< 768px) uniquement et déplié à partir de md */
  mobileOnly?: boolean;
  /** Identifiant de section pour l'ouverture automatique par lien d'ancre (#bootcamp, #domaines, etc.) */
  sectionAnchor?: string;
  variant?: "light" | "dark";
  triggerClassName?: string;
  contentClassName?: string;
  className?: string;
  leadingIcon?: React.ReactNode;
  badge?: string;
  /** Style d'icône : chevron (rotation 180°) ou signe plus (+ -> ×) */
  iconType?: "chevron" | "plus";
}

export function Collapsible({
  label,
  closedLabel,
  openLabel,
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  mobileOnly = true,
  sectionAnchor,
  variant = "light",
  triggerClassName,
  contentClassName,
  className,
  leadingIcon,
  badge,
  iconType = "chevron",
}: CollapsibleProps) {
  const { compactMobile } = useMotionPreferences();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    !compactMobile ? true : defaultOpen
  );
  const contentId = useId();

  const isControlled = typeof controlledOpen === "boolean";
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!sectionAnchor) return;

    const handleOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === sectionAnchor) {
        setOpen(true);
      }
    };

    window.addEventListener("cig-open-anchor", handleOpenAnchor);
    let rafId = 0;
    if (window.location.hash === `#${sectionAnchor}`) {
      rafId = window.requestAnimationFrame(() => setOpen(true));
    }
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("cig-open-anchor", handleOpenAnchor);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionAnchor]);

  const effectiveCollapsed =
    (mobileOnly ? compactMobile : true) && !isOpen;
  const displayLabel = isOpen
    ? openLabel || label
    : closedLabel || label;

  const isDark = variant === "dark";

  return (
    <div className={cn("min-w-0", className)}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setOpen(!isOpen)}
        className={cn(
          "flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 text-left text-sm font-medium cursor-pointer",
          mobileOnly && "md:hidden",
          isDark
            ? "border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.1]"
            : "border border-[#E5DFF0] bg-[#FBF9FE] text-[#2A1650] hover:border-[#6F42B8]/40 hover:bg-[#F6F4FA]",
          triggerClassName
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          {leadingIcon && <span className="shrink-0">{leadingIcon}</span>}
          <span className="min-w-0 break-words leading-snug">{displayLabel}</span>
          {badge && (
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                isDark
                  ? "bg-[#E5C178]/20 text-[#E5C178]"
                  : "bg-[#EFEAF7] text-[#6F42B8]"
              )}
            >
              {badge}
            </span>
          )}
        </span>

        {iconType === "plus" ? (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-6 w-6 shrink-0 items-center justify-center text-lg leading-none font-normal",
              isDark ? "text-[#E5C178]" : "text-[#6F42B8]"
            )}
          >
            {isOpen ? "−" : "+"}
          </span>
        ) : (
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-4.5 w-4.5 shrink-0",
              isDark ? "text-[#E5C178]" : "text-[#6F42B8]",
              isOpen && "rotate-180"
            )}
          />
        )}
      </button>

      <div
        id={contentId}
        data-open={effectiveCollapsed ? "false" : "true"}
        className={cn(
          "cig-collapsible-panel",
          effectiveCollapsed
            ? mobileOnly
              ? "hidden md:block"
              : "hidden"
            : "block",
          mobileOnly && "md:mt-0"
        )}
      >
        <div className={cn("cig-collapsible-inner", contentClassName)}>
          {children}
        </div>
      </div>
    </div>
  );
}
