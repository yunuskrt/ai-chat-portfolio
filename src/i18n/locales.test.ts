import { describe, expect, test } from 'vitest'
import {
  DEFAULT_LOCALE,
  LOCALES,
  isLocale,
  localeFromPath,
} from '@/i18n/locales'

describe('localeFromPath', () => {
  test.each(LOCALES)('reads /%s', (locale) => {
    expect(localeFromPath(`/${locale}`)).toBe(locale)
  })

  test('reads the first segment of a deeper path', () => {
    expect(localeFromPath('/tr/a/b')).toBe('tr')
  })

  test('reads a path with a trailing slash', () => {
    expect(localeFromPath('/fr/')).toBe('fr')
  })

  test('falls back for an unknown prefix', () => {
    expect(localeFromPath('/xx/tr')).toBe(DEFAULT_LOCALE)
  })

  test('falls back for the root and an empty path', () => {
    expect(localeFromPath('/')).toBe(DEFAULT_LOCALE)
    expect(localeFromPath('')).toBe(DEFAULT_LOCALE)
  })

  test('does not match a locale that is only a prefix of the segment', () => {
    expect(localeFromPath('/english')).toBe(DEFAULT_LOCALE)
  })
})

describe('isLocale', () => {
  test.each(LOCALES)('accepts %s', (locale) => {
    expect(isLocale(locale)).toBe(true)
  })

  test.each(['', 'EN', 'de', 'en-US'])('rejects %j', (value) => {
    expect(isLocale(value)).toBe(false)
  })
})
