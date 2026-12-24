import React from "react";
import { CheckCircle2 } from "lucide-react";

export function ConfirmationCelebration() {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#065F46]">
      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
    </div>
  );
}
