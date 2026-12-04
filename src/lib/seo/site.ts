import type { Locale } from '@/i18n/locales'

export const SITE_URL = 'https://yunuskerestecioglu.com'

export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  tr: 'tr_TR',
  fr: 'fr_FR',
}

export const absoluteUrl = (path: string): string =>
  new URL(path, SITE_URL).toString()
