import { describe, expect, test } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import {
  FALLBACK_CHIP_COUNT,
  fallbackChips,
  listChips,
} from '@/lib/chat/suggestions'
import { getChat } from '@/lib/content/load'

const ids = (chips: { id: string }[]) => chips.map(({ id }) => id)

describe('listChips', () => {
  test('sorts by chipOrder and drops intents without a label', () => {
    const chips = listChips([
      { id: 'b', chipLabel: 'B', chipOrder: 1 },
      { id: 'none' },
      { id: 'a', chipLabel: 'A', chipOrder: 0 },
    ])
    expect(ids(chips)).toEqual(['a', 'b'])
  })

  test.each(LOCALES)('lists the real chips in order for %s', (locale) => {
    const chips = listChips(getChat(locale).intents)
    expect(ids(chips)).toEqual([
      'projects',
      'experience',
      'skills',
      'credentials',
      'contact',
    ])
    chips.forEach(({ chipLabel }) => expect(chipLabel).not.toBe(''))
  })
})

describe('fallbackChips', () => {
  test('returns the first chips only', () => {
    const chips = fallbackChips(getChat('en').intents)
    expect(chips).toHaveLength(FALLBACK_CHIP_COUNT)
    expect(ids(chips)).toEqual(['projects', 'experience', 'skills'])
  })
})
