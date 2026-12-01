import { describe, expect, expectTypeOf, test } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import {
  isLocalized,
  localize,
  type Resolved,
  resolveLocalized,
} from '@/lib/content/localize'
import type { Localized } from '@/lib/content/schemas'

const greeting: Localized = { en: 'Hello', tr: 'Merhaba', fr: 'Bonjour' }

describe('localize', () => {
  test.each(LOCALES)('picks the %s value', (locale) => {
    expect(localize(greeting, locale)).toBe(greeting[locale])
  })
})

describe('isLocalized', () => {
  test('accepts an object with exactly the locales as strings', () => {
    expect(isLocalized(greeting)).toBe(true)
  })

  test.each([
    ['a missing locale', { en: '/cv.pdf', tr: '/cv-tr.pdf' }],
    ['only English', { en: '/cv.pdf' }],
    ['an extra key', { ...greeting, de: 'Hallo' }],
    ['array values', { en: ['a'], tr: ['b'], fr: ['c'] }],
    ['a non-string value', { en: 'a', tr: 'b', fr: 3 }],
    ['an array', ['en', 'tr', 'fr']],
    ['a string', 'Hello'],
    ['null', null],
  ])('rejects %s', (_label, value) => {
    expect(isLocalized(value)).toBe(false)
  })
})

describe('resolveLocalized', () => {
  const sample = {
    title: greeting,
    year: 2024,
    end: null,
    tags: ['React', 'Next.js'],
    links: [{ label: greeting, url: 'https://example.com' }],
    nested: { deeper: { text: greeting, flag: true } },
    keywords: { en: ['hi'], tr: ['selam'], fr: ['salut'] },
  }

  test('replaces every localized field and leaves the rest untouched', () => {
    expect(resolveLocalized(sample, 'tr')).toEqual({
      title: 'Merhaba',
      year: 2024,
      end: null,
      tags: ['React', 'Next.js'],
      links: [{ label: 'Merhaba', url: 'https://example.com' }],
      nested: { deeper: { text: 'Merhaba', flag: true } },
      keywords: { en: ['hi'], tr: ['selam'], fr: ['salut'] },
    })
  })

  test('does not mutate its input', () => {
    const before = structuredClone(sample)
    resolveLocalized(sample, 'fr')
    expect(sample).toEqual(before)
  })

  test('maps localized types to strings', () => {
    type Sample = { title: Localized; note?: Localized; items: Localized[] }
    expectTypeOf<Resolved<Sample>>().toEqualTypeOf<{
      title: string
      note?: string
      items: string[]
    }>()
  })
})
