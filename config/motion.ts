export type MotionMode = "off" | "reduced" | "full";

/**
 * Configuration globale de la couche d'animations et du repli mobile compact.
 * Modifier `mode` ("off" | "reduced" | "full") ou `compactMobile` pour ajuster globalement le comportement.
 */
export const motionConfig = {
  /** Interrupteur global d'intensité : "off" (désactivé), "reduced" (réduit), "full" (complet) */
  mode: "full" as MotionMode,

  /** Active le repli progressif des sections sur mobile (< 768 px) afin de tenir dans 7 écrans */
  compactMobile: true,

  /** Seuil mobile en pixels (aligné sur Tailwind `md`) */
  mobileBreakpointPx: 767,

  /** Courbes de Bézier du système de mouvement CIG */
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

  /** Durées principales en secondes */
  durations: {
    micro: 0.15,
    standard: 0.48,
    scene: 0.95,
    reducedFade: 0.14,
    splashMaxMs: 1050,
    stepTransition: 0.28,
    accordion: 0.3,
  },

  /** Décalages entre éléments en cascade (en secondes) */
  stagger: {
    base: 0.075,
    heroWord: 0.07,
    fast: 0.055,
  },

  /** Distances maximales de translation (en pixels) */
  distance: {
    revealY: 28,
    slideX: 24,
    pageSlideY: 16,
    magneticMax: 6,
    parallaxMax: 10,
    tiltMaxDeg: 4,
    errorShakeX: 6,
  },

  /** Déclenchement d'entrée une seule fois à 15 % de visibilité */
  viewport: {
    once: true,
    amount: 0.15,
  },

  /** Garde-fous de performance et limites de particules SVG/CSS */
  performance: {
    minFpsThreshold: 40,
    lowFpsWindowMs: 2000,
    maxDeviceMemoryGb: 2,
    maxNetworkDotsDesktop: 24,
    maxNetworkDotsMobile: 10,
    maxBurstParticles: 12,
    maxConfettiParticles: 36,
  },
} as const;
