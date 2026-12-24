import React from "react";
import { cn } from "@/lib/utils";

interface EmblemProps {
  variant?: "color" | "white" | "mono";
  className?: string;
  decorative?: boolean;
}

/**
 * Emblème géométrique CIG : « C » ouvert avec personnage-flèche ascendant à l'intérieur.
 */
export function BrandEmblem({
  variant = "color",
  className,
  decorative = true,
}: EmblemProps) {
  const cFill =
    variant === "white"
      ? "#FFFFFF"
      : variant === "mono"
        ? "currentColor"
        : "#6F42B8";

  const arrowFill =
    variant === "white"
      ? "#FFFFFF"
      : variant === "mono"
        ? "currentColor"
        : "#B8862D";

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Emblème Campus Innovation Group"}
    >
      <path
        d="M88.41 33A42 42 0 1 0 88.41 67H68.33A25 25 0 1 1 68.33 33H88.41Z"
        fill={cFill}
      />
      <path
        d="M46 72V55.2L33 53.5L50 38.5L67 53.5L54 55.2V72H46Z"
        fill={arrowFill}
      />
      <circle cx="50" cy="31.5" r="5.2" fill={arrowFill} />
    </svg>
  );
}

interface BrandLogoProps {
  variant?: "color" | "white" | "mono";
  layout?: "horizontal" | "stacked";
  className?: string;
  emblemClassName?: string;
  traceOnView?: boolean;
}

export function BrandLogo({
  variant = "color",
  layout = "horizontal",
  className,
  emblemClassName,
}: BrandLogoProps) {
  const textColor =
    variant === "white"
      ? "text-white"
      : variant === "mono"
        ? "text-current"
        : "text-[#2A1650]";

  if (layout === "stacked") {
    return (
      <span className={cn("inline-flex flex-col items-center gap-2.5", className)}>
        <BrandEmblem
          variant={variant}
          className={cn("h-12 w-12", emblemClassName)}
        />
        <span
          className={cn(
            "font-serif text-xs font-semibold uppercase tracking-[0.22em] text-center",
            textColor
          )}
        >
          CAMPUS INNOVATION GROUP
        </span>
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2 sm:gap-3", className)}>
      <BrandEmblem
        variant={variant}
        className={cn("h-8 w-8 sm:h-10 sm:w-10", emblemClassName)}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif text-xs sm:text-base font-semibold tracking-tight whitespace-nowrap",
            textColor
          )}
        >
          Campus Innovation Group
        </span>
        <span
          className={cn(
            "hidden sm:block text-[10px] font-medium tracking-[0.18em] uppercase mt-1",
            variant === "white" ? "text-[#E5C178]" : "text-[#78520E]"
          )}
        >
          ENEAM · Pilote
        </span>
      </span>
    </span>
  );
}
