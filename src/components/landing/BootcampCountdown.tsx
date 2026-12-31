"use client";

import React, { useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  started: boolean;
}

function computeRemaining(targetIso: string, nowMs: number): TimeParts {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, started: true };
  }
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes, started: false };
}

function subscribeMinuteTick(onStoreChange: () => void): () => void {
  const timer = window.setInterval(onStoreChange, 60000);
  return () => window.clearInterval(timer);
}

function getClientMinuteBucket(): number {
  return Math.floor(Date.now() / 60000) * 60000;
}

function getServerSnapshot(): number | null {
  return null;
}

export function BootcampCountdown({
  tone = "dark",
}: {
  tone?: "light" | "dark";
}) {
  const clientNowMs = useSyncExternalStore(
    subscribeMinuteTick,
    getClientMinuteBucket,
    getServerSnapshot
  );

  const isDarkSurface = tone === "dark";
  const textCls = isDarkSurface ? "text-white/85" : "text-[#6B6577]";
  const strongCls = isDarkSurface ? "text-white" : "text-[#2A1650]";

  if (clientNowMs === null) {
    return null;
  }

  const remaining = computeRemaining(
    siteConfig.dates.countdownTarget,
    clientNowMs
  );

  if (remaining.started) {
    return (
      <span
        className={cn(
          "text-xs sm:text-sm font-medium",
          isDarkSurface ? "text-[#FEF3C7]" : "text-[#6F42B8]"
        )}
      >
        Bootcamp en cours ·{" "}
      </span>
    );
  }

  return (
    <span className={cn("text-xs sm:text-sm font-medium", textCls)}>
      Dans{" "}
      <strong className={cn("font-semibold tabular-nums", strongCls)}>
        {remaining.days} j {remaining.hours} h
      </strong>
      {" · "}
    </span>
  );
}
