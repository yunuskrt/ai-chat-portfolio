import { describe, expect, test } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import {
  X_DEFAULT,
  buildAlternates,
  buildLanguages,
  localePath,
} from '@/lib/seo/alternates'
import { absoluteUrl } from '@/lib/seo/site'

describe('buildAlternates', () => {
  test.each(LOCALES)('%s is its own canonical', (locale) => {
    expect(buildAlternates(locale).canonical).toBe(`/${locale}`)
  })

  test('lists every locale and x-default pointing to English', () => {
    expect(buildAlternates('tr').languages).toEqual({
      en: '/en',
      tr: '/tr',
      fr: '/fr',
      [X_DEFAULT]: '/en',
    })
  })
})

describe('buildLanguages', () => {
  test('maps paths through the given URL builder', () => {
    expect(buildLanguages(absoluteUrl)).toEqual({
      en: 'https://yunuskerestecioglu.com/en',
      tr: 'https://yunuskerestecioglu.com/tr',
      fr: 'https://yunuskerestecioglu.com/fr',
      [X_DEFAULT]: 'https://yunuskerestecioglu.com/en',
    })
  })
})

describe('localePath', () => {
  test('prefixes the locale', () => {
    expect(localePath('fr')).toBe('/fr')
  })
})
