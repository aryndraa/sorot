/**
 * Global Motion Design Tokens for SOROT.
 * All panels, modals, dropdowns, and homepage animations share these
 * GPU-friendly (`transform` & `opacity`) timing and easing curves.
 */

export const SOROT_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SOROT_DURATION = {
  fast: 0.15,
  normal: 0.25,
  entrance: 0.85,
  showcase: 1.05,
} as const;

export const SOROT_SPRING_PILL = {
  type: "spring" as const,
  stiffness: 220,
  damping: 30,
  mass: 0.95,
};

export const SOROT_MODAL_TRANSITION = {
  duration: SOROT_DURATION.normal,
  ease: SOROT_EASE,
};

export const SOROT_DROPDOWN_TRANSITION = {
  duration: SOROT_DURATION.fast,
  ease: SOROT_EASE,
};
