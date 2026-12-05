export const LOCALES = ['en', 'tr', 'fr'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (value: string): value is Locale =>
  (LOCALES as readonly string[]).includes(value)

// The first path segment when it is a locale, for pages outside next-intl
export const localeFromPath = (pathname: string): Locale => {
  const first = pathname.split('/').find((segment) => segment !== '') ?? ''
  return isLocale(first) ? first : DEFAULT_LOCALE
}
