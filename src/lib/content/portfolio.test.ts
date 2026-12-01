import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import portfolio from '@/content/portfolio.json'
import { portfolioSchema } from '@/lib/content/schemas'

const IDENTICAL_ACROSS_LOCALES = [
  'LEGO',
  'GitHub',
  'Full-stack',
  'Cloud',
  'Université Claude Bernard Lyon I',
  'Sainte Pulchérie',
]

type Entry = { path: string; value: unknown }

const collect = (value: unknown, path = ''): Entry[] => {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collect(item, `${path}[${index}]`))
  }
  if (value && typeof value === 'object') {
    return [
      { path, value },
      ...Object.entries(value).flatMap(([key, child]) =>
        collect(child, `${path}.${key}`),
      ),
    ]
  }
  return [{ path, value }]
}

const isLocalized = (
  value: unknown,
): value is { en: string; tr: string; fr: string } =>
  !!value &&
  typeof value === 'object' &&
  ['en', 'tr', 'fr'].every(
    (locale) => typeof (value as Record<string, unknown>)[locale] === 'string',
  )

const entries = collect(portfolio)

describe('portfolio.json', () => {
  test('matches the portfolio schema', () => {
    const result = portfolioSchema.safeParse(portfolio)
    const issues = result.success ? '' : z.prettifyError(result.error)
    expect(issues).toBe('')
  })

  test('has no TODO placeholders left', () => {
    const placeholders = entries
      .filter(({ value }) => typeof value === 'string' && /TODO/.test(value))
      .map(({ path }) => path)
    expect(placeholders).toEqual([])
  })

  test('copies English into tr or fr only for allowed names', () => {
    const copied = entries.flatMap(({ path, value }) =>
      isLocalized(value)
        ? (['tr', 'fr'] as const)
            .filter((locale) => value[locale] === value.en)
            .filter(() => !IDENTICAL_ACROSS_LOCALES.includes(value.en))
            .map((locale) => `${path}.${locale}: ${value.en}`)
        : [],
    )
    expect(copied).toEqual([])
  })
})
