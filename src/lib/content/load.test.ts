import { describe, expect, expectTypeOf, test } from 'vitest'
import { z } from 'zod'
import portfolioData from '@/content/portfolio.json'
import { LOCALES } from '@/i18n/locales'
import { sortProjects } from '@/lib/content/derived'
import { isLocalized } from '@/lib/content/localize'
import {
  getPortfolio,
  parseContent,
  resolvePortfolio,
} from '@/lib/content/load'
import { localizedSchema, portfolioSchema } from '@/lib/content/schemas'

const raw = portfolioSchema.parse(portfolioData)

const hasLocalized = (value: unknown): boolean => {
  if (isLocalized(value)) return true
  if (Array.isArray(value)) return value.some(hasLocalized)
  if (value && typeof value === 'object') {
    return Object.values(value).some(hasLocalized)
  }
  return false
}

describe('parseContent', () => {
  const schema = z.strictObject({ title: localizedSchema })

  test('returns the parsed data when it is valid', () => {
    const data = { title: { en: 'a', tr: 'b', fr: 'c' } }
    expect(parseContent(schema, data, 'sample.json')).toEqual(data)
  })

  test('returns the schema output, not the raw input', () => {
    const data = { title: { en: '  a  ', tr: 'b', fr: 'c' } }
    expect(parseContent(schema, data, 'sample.json').title.en).toBe('a')
  })

  test('throws with the file name and the issue path', () => {
    const data = { title: { en: 'a', fr: 'c' } }
    expect(() => parseContent(schema, data, 'sample.json')).toThrow(
      /Invalid content in sample\.json[\s\S]*title\.tr/,
    )
  })
})

describe('getPortfolio', () => {
  test.each(LOCALES)('resolves every localized field for %s', (locale) => {
    const portfolio = getPortfolio(locale)
    expect(portfolio.profile.headline).toBe(raw.profile.headline[locale])
    expect(portfolio.profile.role).toBe(raw.profile.role[locale])
    expect(portfolio.projects[0].summary).toBe(raw.projects[0].summary[locale])
    expect(hasLocalized(portfolio)).toBe(false)
  })

  test('keeps facts that are not localized', () => {
    const portfolio = getPortfolio('fr')
    expect(portfolio.profile.name).toBe(raw.profile.name)
    expect(portfolio.contact.email).toBe(raw.contact.email)
    expect(portfolio.experience[0].start).toBe(raw.experience[0].start)
  })

  test('sorts the real projects featured first without losing any', () => {
    const { projects } = getPortfolio('en')
    const sorted = sortProjects(projects)
    const featuredFlags = sorted.map((project) => project.featured === true)
    expect(sorted.map((project) => project.id).sort()).toEqual(
      projects.map((project) => project.id).sort(),
    )
    expect(featuredFlags).toEqual(
      [...featuredFlags].sort((a, b) => Number(b) - Number(a)),
    )
  })

  test('returns the same object for repeated calls', () => {
    expect(getPortfolio('tr')).toBe(getPortfolio('tr'))
  })

  test('exposes plain string types', () => {
    const portfolio = getPortfolio('en')
    expectTypeOf(portfolio.profile.headline).toEqualTypeOf<string>()
    expectTypeOf(portfolio.profile.cv).toEqualTypeOf<string>()
    expectTypeOf(portfolio.projects[0].overview).toEqualTypeOf<
      string | undefined
    >()
    expectTypeOf(portfolio.experience[0].end).toEqualTypeOf<string | null>()
  })
})

describe('resolvePortfolio cv', () => {
  const withCv = (cv: typeof raw.profile.cv) => ({
    ...raw,
    profile: { ...raw.profile, cv },
  })

  test('uses the English CV when there is only one', () => {
    for (const locale of LOCALES) {
      expect(getPortfolio(locale).profile.cv).toBe(raw.profile.cv.en)
    }
  })

  test('uses the locale CV and falls back to English', () => {
    const portfolio = withCv({ en: '/cv-en.pdf', tr: '/cv-tr.pdf' })
    expect(resolvePortfolio(portfolio, 'tr').profile.cv).toBe('/cv-tr.pdf')
    expect(resolvePortfolio(portfolio, 'fr').profile.cv).toBe('/cv-en.pdf')
  })

  test('resolves a CV in all three languages as a path, not as text', () => {
    const cv = { en: '/cv-en.pdf', tr: '/cv-tr.pdf', fr: '/cv-fr.pdf' }
    const portfolio = withCv(cv)
    for (const locale of LOCALES) {
      expect(resolvePortfolio(portfolio, locale).profile.cv).toBe(cv[locale])
    }
  })
})
