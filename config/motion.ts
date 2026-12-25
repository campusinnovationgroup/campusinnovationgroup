export type MotionMode = "off" | "lite" | "reduced" | "full";

/**
 * Configuration globale sobre :
 * - Transitions rapides sur transform / opacity uniquement
 * - Rotateurs fonctionnels (Domaines, Récompenses, Carrousel mobile) mis en pause automatique
 *   sur interaction et désactivés immédiatement en mode « Réduire les animations » ou sans JS.
 */
export const motionConfig = {
  mode: "full" as MotionMode,
  compactMobile: true,
  mobileBreakpointPx: 767,

  easings: {
    enter: [0.16, 1, 0.3, 1] as const,
    exit: [0.7, 0, 0.84, 0] as const,
    comfort: [0.65, 0, 0.35, 1] as const,
  },

  easingsCss: {
    enter: "cubic-bezier(0.16, 1, 0.3, 1)",
    exit: "cubic-bezier(0.7, 0, 0.84, 0)",
    comfort: "cubic-bezier(0.65, 0, 0.35, 1)",
  },

  durations: {
    micro: 0.15,
    standard: 0.25,
    scene: 0.3,
    reducedFade: 0.12,
    splashMaxMs: 0,
    stepTransition: 0.15,
    accordion: 0.2,
  },

  stagger: {
    base: 0,
    heroWord: 0,
    fast: 0,
  },

  distance: {
    revealY: 0,
    slideX: 0,
    pageSlideY: 0,
    magneticMax: 0,
    parallaxMax: 0,
    tiltMaxDeg: 0,
    errorShakeX: 0,
  },

  viewport: {
    once: true,
    amount: 0.15,
  },

  performance: {
    lowestAutoMode: "lite" as const,
    minFpsThreshold: 40,
    lowFpsWindowMs: 2000,
    maxDeviceMemoryGb: 2,
    maxNetworkDotsDesktop: 0,
    maxNetworkDotsMobile: 0,
    maxBurstParticles: 0,
    maxConfettiParticles: 0,
  },
} as const;
