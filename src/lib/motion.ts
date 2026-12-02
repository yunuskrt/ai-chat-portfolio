const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// Browser only: read at event time, never during render
export const prefersReducedMotion = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches

export const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? 'auto' : 'smooth'
