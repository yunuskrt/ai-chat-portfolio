import { z } from 'zod'
import portfolioData from '@/content/portfolio.json'
import type { Locale } from '@/i18n/locales'
import { type Resolved, resolveLocalized } from '@/lib/content/localize'
import { type Portfolio, portfolioSchema } from '@/lib/content/schemas'

type ResolvedProfile = Omit<Resolved<Portfolio['profile']>, 'cv'> & {
  cv: string
}

export type ResolvedPortfolio = Omit<Resolved<Portfolio>, 'profile'> & {
  profile: ResolvedProfile
}

export const parseContent = <Schema extends z.ZodType>(
  schema: Schema,
  data: unknown,
  file: string,
): z.output<Schema> => {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new Error(
      `Invalid content in ${file}\n${z.prettifyError(result.error)}`,
    )
  }
  return result.data
}

export const resolvePortfolio = (
  portfolio: Portfolio,
  locale: Locale,
): ResolvedPortfolio => {
  const {
    profile: { cv, ...profile },
    ...rest
  } = portfolio
  return {
    ...resolveLocalized(rest, locale),
    profile: { ...resolveLocalized(profile, locale), cv: cv[locale] ?? cv.en },
  }
}

const PORTFOLIO = parseContent(
  portfolioSchema,
  portfolioData,
  'src/content/portfolio.json',
)

const RESOLVED_BY_LOCALE = new Map<Locale, ResolvedPortfolio>()

export const getPortfolio = (locale: Locale): ResolvedPortfolio => {
  const cached = RESOLVED_BY_LOCALE.get(locale)
  if (cached) return cached
  const resolved = resolvePortfolio(PORTFOLIO, locale)
  RESOLVED_BY_LOCALE.set(locale, resolved)
  return resolved
}
