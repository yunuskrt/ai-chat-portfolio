import {
  type AbstractIntlMessages,
  createTranslator,
  IntlErrorCode,
} from 'next-intl'
import { describe, expect, test } from 'vitest'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales'
import { routing } from '@/i18n/routing'

const MESSAGES: Record<Locale, unknown> = { en, tr, fr }

// Read the same way global-error.tsx reads them
const ERROR_COPY = {
  en: en.system.error,
  tr: tr.system.error,
  fr: fr.system.error,
}

type Leaf = [path: string, value: unknown]

const leaves = (value: unknown, path = ''): Leaf[] =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.entries(value).flatMap(([key, child]) =>
        leaves(child, path ? `${path}.${key}` : key),
      )
    : [[path, value]]

const pathsOf = (locale: Locale) => leaves(MESSAGES[locale]).map(([p]) => p)

describe('messages', () => {
  const reference = pathsOf(DEFAULT_LOCALE)

  test('has a message file for every locale', () => {
    expect(Object.keys(MESSAGES).sort()).toEqual([...LOCALES].sort())
  })

  test.each(LOCALES)('%s has exactly the same keys as English', (locale) => {
    const paths = pathsOf(locale)
    expect({
      missing: reference.filter((path) => !paths.includes(path)),
      extra: paths.filter((path) => !reference.includes(path)),
    }).toEqual({ missing: [], extra: [] })
  })

  test.each(LOCALES)('%s keeps the English placeholders', (locale) => {
    // plural branch text sits at odd brace depths; arguments open at even
    const argsOf = (value: unknown) => {
      const names = new Set<string>()
      let depth = 0
      ;[...String(value)].forEach((char, index, chars) => {
        if (char === '}') depth--
        if (char !== '{') return
        const name = /^\w+/.exec(chars.slice(index + 1).join(''))?.[0]
        if (depth % 2 === 0 && name) names.add(name)
        depth++
      })
      return [...names].sort()
    }
    const english = new Map(leaves(en))
    const mismatched = leaves(MESSAGES[locale])
      .filter(
        ([path, value]) =>
          argsOf(value).join() !== argsOf(english.get(path)).join(),
      )
      .map(([path]) => path)
    expect(mismatched).toEqual([])
  })

  test.each(LOCALES)('%s keeps the English rich-text tags', (locale) => {
    const tagsOf = (value: unknown) =>
      [...String(value).matchAll(/<\/?(\w+)>/g)].map(([tag]) => tag).join()
    const english = new Map(leaves(en))
    const mismatched = leaves(MESSAGES[locale])
      .filter(([path, value]) => tagsOf(value) !== tagsOf(english.get(path)))
      .map(([path]) => path)
    expect(mismatched).toEqual([])
  })

  test.each(LOCALES)('%s has no empty or non-text values', (locale) => {
    const empty = leaves(MESSAGES[locale])
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([path]) => path)
    expect(empty).toEqual([])
  })
})

describe('message syntax', () => {
  const SYNTAX_ERRORS: string[] = [
    IntlErrorCode.INVALID_MESSAGE,
    IntlErrorCode.INVALID_KEY,
  ]

  test.each(LOCALES)('%s messages are valid ICU', (locale) => {
    const invalid: string[] = []
    const t = createTranslator({
      locale,
      messages: MESSAGES[locale] as AbstractIntlMessages,
      onError: (error) => {
        if (SYNTAX_ERRORS.includes(error.code)) invalid.push(error.message)
      },
    }) as (key: string) => string
    pathsOf(locale).forEach((path) => t(path))
    expect(invalid).toEqual([])
  })

  // global-error has no next-intl provider and shows these strings raw
  test.each(LOCALES)('%s system.error reads the same without ICU', (locale) => {
    const t = createTranslator({
      locale,
      messages: MESSAGES[locale] as AbstractIntlMessages,
    }) as (key: string) => string
    const changed = Object.entries(ERROR_COPY[locale])
      .filter(([key, raw]) => t(`system.error.${key}`) !== raw)
      .map(([key]) => key)
    expect(changed).toEqual([])
  })
})

describe('routing', () => {
  test('uses the single locale list and default', () => {
    expect(routing.locales).toEqual(LOCALES)
    expect(routing.defaultLocale).toBe(DEFAULT_LOCALE)
  })

  test('keeps the language cookie for a year', () => {
    const cookie = routing.localeCookie
    const maxAge = typeof cookie === 'object' ? cookie.maxAge : undefined
    expect(maxAge).toBe(60 * 60 * 24 * 365)
  })
})
