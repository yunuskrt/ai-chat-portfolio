import { describe, expect, test } from 'vitest'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import { LOCALES } from '@/i18n/locales'
import {
  ASK_NEXT,
  FALLBACK_CHIP_COUNT,
  fallbackChips,
  listAskNext,
  listChips,
} from '@/lib/chat/suggestions'
import { getChat, resolveChat } from '@/lib/content/load'
import { chatSchema, portfolioSchema } from '@/lib/content/schemas'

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

describe('listAskNext', () => {
  test('follows the ASK_NEXT order, not the intents order', () => {
    const asks = listAskNext([
      { id: 'contact' },
      { id: 'skills' },
      { id: 'projects' },
      { id: 'credentials' },
      { id: 'experience' },
    ])
    expect(ids(asks)).toEqual([...ASK_NEXT])
  })

  test('leaves out an id with no intent', () => {
    const asks = listAskNext([{ id: 'projects' }, { id: 'contact' }])
    expect(ids(asks)).toEqual(['projects', 'contact'])
  })

  test('keeps the whole intent', () => {
    const [ask] = listAskNext([{ id: 'projects', reply: 'R' }])
    expect(ask).toEqual({ id: 'projects', reply: 'R' })
  })

  test('drops credentials when that section is empty', () => {
    const portfolio = portfolioSchema.parse(portfolioData)
    const empty = {
      ...portfolio,
      certificates: [],
      education: [],
      profile: { ...portfolio.profile, spokenLanguages: [] },
    }
    const chat = resolveChat(chatSchema.parse(chatData), empty, 'en')
    expect(ids(listAskNext(chat.intents))).toEqual([
      'projects',
      'experience',
      'contact',
    ])
  })

  test.each(LOCALES)('finds every Ask next intent for %s', (locale) => {
    expect(ids(listAskNext(getChat(locale).intents))).toEqual([...ASK_NEXT])
  })
})
