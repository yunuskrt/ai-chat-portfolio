import { defineRouting } from 'next-intl/routing'
import { DEFAULT_LOCALE, LOCALES } from '@/i18n/locales'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'always',
  localeCookie: { maxAge: ONE_YEAR_IN_SECONDS },
})
