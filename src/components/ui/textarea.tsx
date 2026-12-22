import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, rows = 4, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "flex min-h-[104px] w-full rounded-[12px] border border-[#D9D1E8] bg-white px-3.5 py-2.5 text-sm sm:text-[15px] text-[#2A1650] placeholder:text-[#6B6577]/70 transition-colors focus-visible:border-[#6F42B8] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#6F42B8]/30 disabled:cursor-not-allowed disabled:bg-[#F6F4FA] disabled:opacity-60 aria-[invalid=true]:border-[#B91C1C]",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
