import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex min-h-[44px] h-11 w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3.5 py-2 text-base text-[#2A1650] placeholder:text-[#6B6577]/70 transition-[border-color,box-shadow] duration-150 focus-visible:border-[#6F42B8] focus-visible:shadow-[0_0_0_3px_rgba(111,66,184,0.12)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#6F42B8]/30 disabled:cursor-not-allowed disabled:bg-[#F6F4FA] disabled:opacity-60 aria-[invalid=true]:border-[#B91C1C]",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
