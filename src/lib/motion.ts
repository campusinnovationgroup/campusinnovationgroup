import { motionConfig } from "@/config/motion";

export const MOTION_EASE = motionConfig.easings;
export const MOTION_DURATION = motionConfig.durations;
export const MOTION_DISTANCE = motionConfig.distance;
export const MOTION_VIEWPORT = motionConfig.viewport;

export function hasConstrainedDevice(): boolean {
  if (typeof window === "undefined") return false;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  if (nav.connection?.saveData) {
    return true;
  }

  if (
    typeof nav.deviceMemory === "number" &&
    nav.deviceMemory <= motionConfig.performance.maxDeviceMemoryGb
  ) {
    return true;
  }

  return false;
}
