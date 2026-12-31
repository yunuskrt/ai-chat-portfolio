import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import portfolio from '@/content/portfolio.json'
import { isLocalized } from '@/lib/content/localize'
import { portfolioSchema } from '@/lib/content/schemas'
import { SITE_URL } from '@/lib/seo/site'

const IDENTICAL_ACROSS_LOCALES = [
  'LEGO',
  'GitHub',
  'Full-stack',
  'Cloud',
  'Université Claude Bernard Lyon I',
  'Sainte Pulchérie',
]

// Ten digits or more, however they are spaced; a date has at most eight
const PHONE_NUMBER = /(?:\d[\s().-]*){10,}/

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

  test('links this project to the address the site uses', () => {
    const project = portfolio.projects.find(
      ({ id }) => id === 'ai-chat-portfolio',
    )
    expect(project?.links.map(({ url }) => url)).toContain(SITE_URL)
  })

  // D06: the repository is public. Only the path is shown on a failure
  test('holds no phone number', () => {
    const numbers = entries
      .filter(
        ({ value }) =>
          typeof value === 'string' &&
          !value.startsWith('http') &&
          PHONE_NUMBER.test(value),
      )
      .map(({ path }) => path)
    expect(numbers).toEqual([])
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

describe('credential files', () => {
  test('every image and PDF exists under public/', () => {
    const data = portfolioSchema.parse(portfolio)
    const paths = [...data.certificates, ...data.badges].flatMap((item) =>
      item.pdf ? [item.image, item.pdf] : [item.image],
    )
    const missing = paths.filter(
      (path) => !existsSync(join(process.cwd(), 'public', path)),
    )
    expect(missing).toEqual([])
  })
})
