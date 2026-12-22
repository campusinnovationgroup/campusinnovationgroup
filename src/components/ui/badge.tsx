import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "purple" | "gold" | "neutral" | "success" | "warning" | "danger";
}

const badgeStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  purple: "bg-[#F6F4FA] text-[#5B32A3] border-[#E1D8F2]",
  gold: "bg-[#FDF8EE] text-[#8E6316] border-[#EAD6AA]",
  neutral: "bg-[#F3F2F6] text-[#4C4757] border-[#E2E0E8]",
  success: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  warning: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]",
  danger: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
};

export function Badge({
  className,
  variant = "purple",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
