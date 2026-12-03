const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// Browser only: read at event time, never during render
export const prefersReducedMotion = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches

export const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? 'auto' : 'smooth'

// CSS durations in ms; the minifier may write 240ms as .24s
export const durationMs = (value: string) => {
  const amount = parseFloat(value)
  if (!Number.isFinite(amount)) return 0
  return value.trim().endsWith('ms') ? amount : amount * 1000
}
