import type { Locale } from '@/i18n/locales'

export const memoizeByLocale = <T extends object>(
  build: (locale: Locale) => T,
) => {
  const cache = new Map<Locale, T>()
  return (locale: Locale): T => {
    const cached = cache.get(locale)
    if (cached) return cached
    const value = build(locale)
    cache.set(locale, value)
    return value
  }
}
