import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "gold"
    | "white"
    | "danger";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#6F42B8] text-white hover:bg-[#5E35A2] active:bg-[#4F2B8B] shadow-sm border border-transparent",
  secondary:
    "bg-[#F6F4FA] text-[#2A1650] hover:bg-[#EBE5F5] border border-[#E2DAF0]",
  outline:
    "bg-transparent text-[#6F42B8] border border-[#6F42B8] hover:bg-[#F6F4FA]",
  ghost:
    "bg-transparent text-[#2A1650] hover:bg-[#F6F4FA] border border-transparent",
  gold:
    "bg-[#D4A243] text-[#2A1650] hover:bg-[#C79332] font-semibold shadow-sm border border-transparent",
  white:
    "bg-white text-[#2A1650] hover:bg-[#F6F4FA] font-semibold shadow-sm border border-white/20",
  danger:
    "bg-[#991B1B] text-white hover:bg-[#7F1D1D] border border-transparent",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "min-h-[44px] h-11 px-4 text-sm rounded-[10px]",
  md: "min-h-[44px] h-11 px-5 text-sm sm:text-[15px] rounded-[12px]",
  lg: "min-h-[48px] h-12 px-6 text-[15px] sm:text-base rounded-[12px]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      type = "button",
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(
          "inline-flex max-w-full items-center justify-center gap-2 font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F42B8] disabled:pointer-events-none disabled:opacity-50 cursor-pointer text-center sm:whitespace-nowrap",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
