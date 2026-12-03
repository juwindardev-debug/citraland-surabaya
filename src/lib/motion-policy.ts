/**
 * Motion policy (pure, testable). Accessibility first: when the user prefers reduced
 * motion, we skip scroll/entrance animations and count-ups (render final state).
 */
export interface MotionEnv {
  reducedMotion: boolean;
}
export function animationsAllowed(env: MotionEnv): boolean {
  return !env.reducedMotion;
}
export function readMotionEnv(): MotionEnv {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { reducedMotion: true };
  }
  try {
    return { reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false };
  } catch {
    return { reducedMotion: false };
  }
}
