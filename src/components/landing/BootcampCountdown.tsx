"use client";

import React, { useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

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

function RollingNumber({ value }: { value: number }) {
  const { isReduced } = useMotionPreferences();

  if (isReduced) {
    return <span>{value}</span>;
  }

  return (
    <span className="inline-flex h-[1.25em] overflow-hidden align-bottom tabular-nums">
      <span key={value} className="cig-count-roll">
        {value}
      </span>
    </span>
  );
}

export function BootcampCountdown() {
  const clientNowMs = useSyncExternalStore(
    subscribeMinuteTick,
    getClientMinuteBucket,
    getServerSnapshot
  );

  if (clientNowMs === null) {
    return (
      <span className="text-xs sm:text-sm text-[#6B6577]">
        Bootcamp : {siteConfig.dates.bootcampDatesShortLabel}
      </span>
    );
  }

  const remaining = computeRemaining(
    siteConfig.dates.bootcampStartISO,
    clientNowMs
  );

  if (remaining.started) {
    return (
      <span className="text-xs sm:text-sm font-medium text-[#6F42B8]">
        Bootcamp en cours ou clôturé ({siteConfig.dates.bootcampDatesShortLabel})
      </span>
    );
  }

  return (
    <span className="text-xs sm:text-sm text-[#6B6577]">
      Dans{" "}
      <strong className="font-semibold text-[#2A1650]">
        <RollingNumber value={remaining.days} /> jour
        {remaining.days > 1 ? "s" : ""}
      </strong>
      {remaining.days < 60 && (
        <>
          {" "}
          et{" "}
          <strong className="font-semibold text-[#2A1650]">
            <RollingNumber value={remaining.hours} /> h
          </strong>
        </>
      )}{" "}
      avant le bootcamp
    </span>
  );
}