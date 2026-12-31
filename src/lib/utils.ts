import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export function resolveApplicationFlags(app: {
  wants_bootcamp?: boolean;
  wants_fellow?: boolean;
  fellow_willingness?: string | null;
}): { wantsBootcamp: boolean; wantsFellow: boolean } {
  const wantsBootcamp =
    app.wants_bootcamp !== undefined ? Boolean(app.wants_bootcamp) : true;
  const wantsFellow =
    app.wants_fellow !== undefined
      ? Boolean(app.wants_fellow)
      : app.fellow_willingness === "Oui, pleinement" ||
        app.fellow_willingness === "Oui, selon mes disponibilités";
  return { wantsBootcamp, wantsFellow };
}
