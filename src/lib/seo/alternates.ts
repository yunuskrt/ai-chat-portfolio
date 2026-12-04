import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales'

export const X_DEFAULT = 'x-default'

export const localePath = (locale: Locale): string => `/${locale}`

export const buildLanguages = (
  toUrl: (path: string) => string = (path) => path,
): Record<string, string> => ({
  ...Object.fromEntries(
    LOCALES.map((locale) => [locale, toUrl(localePath(locale))]),
  ),
  [X_DEFAULT]: toUrl(localePath(DEFAULT_LOCALE)),
})

export const buildAlternates = (locale: Locale) => ({
  canonical: localePath(locale),
  languages: buildLanguages(),
})
