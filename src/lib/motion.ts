import type { Transition, Variants } from "framer-motion";
import { motionConfig } from "@/config/motion";

/**
 * Courbes et durées standardisées issues de config/motion.ts.
 */
export const MOTION_EASE = motionConfig.easings;
export const MOTION_DURATION = motionConfig.durations;
export const MOTION_DISTANCE = motionConfig.distance;
export const MOTION_VIEWPORT = motionConfig.viewport;

export const transitionEnter: Transition = {
  duration: MOTION_DURATION.standard,
  ease: MOTION_EASE.enter,
};

export const transitionMicro: Transition = {
  duration: MOTION_DURATION.micro,
  ease: MOTION_EASE.enter,
};

export const transitionScene: Transition = {
  duration: MOTION_DURATION.scene,
  ease: MOTION_EASE.comfort,
};

export const transitionReduced: Transition = {
  duration: MOTION_DURATION.reducedFade,
  ease: MOTION_EASE.comfort,
};

/**
 * Variantes Framer Motion réutilisables (transform / opacity uniquement).
 */
export const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: MOTION_DISTANCE.revealY,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionEnter,
  },
};

export const fadeIn: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: transitionEnter,
  },
};

export const scaleIn: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitionEnter,
  },
};

export const staggerChildren: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: motionConfig.stagger.base,
      delayChildren: 0.04,
    },
  },
};

export const maskReveal: Variants = {
  hidden: {
    clipPath: "inset(0 0 100% 0)",
    y: 16,
    opacity: 0,
  },
  visible: {
    clipPath: "inset(0 0 0% 0)",
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.56,
      ease: MOTION_EASE.enter,
    },
  },
};

export const drawLine: Variants = {
  hidden: {
    pathLength: 0,
    opacity: 0.3,
  },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: {
        duration: MOTION_DURATION.scene,
        ease: MOTION_EASE.comfort,
      },
      opacity: {
        duration: 0.2,
      },
    },
  },
};

/**
 * Détecte côté client les contraintes matérielles et d'économie de données.
 */
export function hasConstrainedDevice(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  if (
    typeof nav.deviceMemory === "number" &&
    nav.deviceMemory <= motionConfig.performance.maxDeviceMemoryGb
  ) {
    return true;
  }
  return false;
}
