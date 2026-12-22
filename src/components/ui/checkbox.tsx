"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const Checkbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "group peer relative inline-flex h-11 w-11 -m-2.5 shrink-0 items-center justify-center rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#6F42B8] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
      className
    )}
    {...props}
  >
    <span className="flex h-5 w-5 items-center justify-center rounded-[6px] border border-[#C7BBE0] bg-white transition-colors group-data-[state=checked]:border-[#6F42B8] group-data-[state=checked]:bg-[#6F42B8] group-data-[state=checked]:text-white">
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </span>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = "Checkbox";
