import { describe, expect, test } from 'vitest'
import { parseReply, takeWords, toPlainText } from '@/lib/chat/reply'
import { countWords } from '@/lib/chat/timing'
import { getChat } from '@/lib/content/load'
import { LOCALES } from '@/i18n/locales'

const wordsIn = (text: string) => countWords(text)

describe('parseReply', () => {
  test('keeps plain text as one segment', () => {
    expect(parseReply('Hello there.')).toEqual([
      { kind: 'text', text: 'Hello there.' },
    ])
  })

  test('parses bold and code between text', () => {
    expect(parseReply('My **featured** work, type `/` now')).toEqual([
      { kind: 'text', text: 'My ' },
      { kind: 'bold', text: 'featured' },
      { kind: 'text', text: ' work, type ' },
      { kind: 'code', text: '/' },
      { kind: 'text', text: ' now' },
    ])
  })

  test('parses segments that touch', () => {
    expect(parseReply('**a**`b`')).toEqual([
      { kind: 'bold', text: 'a' },
      { kind: 'code', text: 'b' },
    ])
  })

  test('leaves an unclosed marker as literal text', () => {
    expect(parseReply('a **b c')).toEqual([{ kind: 'text', text: 'a **b c' }])
    expect(parseReply('type ` here')).toEqual([
      { kind: 'text', text: 'type ` here' },
    ])
    expect(parseReply('')).toEqual([])
  })

  test('leaves a marker that does not touch its text as literal text', () => {
    expect(parseReply('a ** b ** c')).toEqual([
      { kind: 'text', text: 'a ** b ** c' },
    ])
    expect(parseReply('run ` x ` now')).toEqual([
      { kind: 'text', text: 'run ` x ` now' },
    ])
    expect(parseReply('**a b** and `x y`')).toEqual([
      { kind: 'bold', text: 'a b' },
      { kind: 'text', text: ' and ' },
      { kind: 'code', text: 'x y' },
    ])
  })

  test('parsing never changes the word count', () => {
    ;[
      'a ** b ** c',
      'run ` x ` now',
      '**one** two `three`',
      '** leading** and **trailing **',
      '`a` `b`',
      '  spaced   **out**  words  ',
      'line\nbreak **bold**',
    ].forEach((text) =>
      expect(wordsIn(toPlainText(parseReply(text))), text).toBe(
        countWords(text),
      ),
    )
  })

  test('does not nest code inside bold', () => {
    expect(parseReply('**use `x`**')).toEqual([
      { kind: 'bold', text: 'use `x`' },
    ])
  })
})

describe('takeWords', () => {
  const segments = parseReply(
    'Here are **featured ones first**. Type `/all` now',
  )

  test('shows nothing at zero or below', () => {
    expect(takeWords(segments, 0)).toEqual([])
    expect(takeWords(segments, -2)).toEqual([])
  })

  test('cuts inside bold and keeps it bold', () => {
    expect(takeWords(segments, 3)).toEqual([
      { kind: 'text', text: 'Here are ' },
      { kind: 'bold', text: 'featured' },
    ])
  })

  test('a word that runs past a segment takes its punctuation', () => {
    expect(takeWords(segments, 5)).toEqual([
      { kind: 'text', text: 'Here are ' },
      { kind: 'bold', text: 'featured ones first' },
      { kind: 'text', text: '.' },
    ])
  })

  test('cuts at a code segment and keeps it code', () => {
    expect(toPlainText(takeWords(segments, 7))).toBe(
      'Here are featured ones first. Type /all',
    )
    expect(takeWords(segments, 7).at(-1)).toEqual({
      kind: 'code',
      text: '/all',
    })
  })

  test('returns every segment past the end', () => {
    expect(takeWords(segments, 8)).toEqual(segments)
    expect(takeWords(segments, 99)).toBe(segments)
  })

  test('each step shows one more word', () => {
    const total = wordsIn(toPlainText(segments))
    for (let count = 0; count <= total; count += 1) {
      expect(wordsIn(toPlainText(takeWords(segments, count)))).toBe(count)
    }
  })
})

describe('toPlainText', () => {
  test('drops the markers', () => {
    expect(toPlainText(parseReply('A **b** and `c`.'))).toBe('A b and c.')
  })
})

describe('real chat replies', () => {
  test.each(LOCALES)(
    '%s: words match the schedule and no marker survives',
    (locale) => {
      const chat = getChat(locale)
      const replies = [
        chat.intro,
        chat.fallback,
        ...chat.intents.map(({ reply }) => reply),
      ]
      replies.forEach((reply) => {
        const plain = toPlainText(parseReply(reply))
        expect(wordsIn(plain), reply).toBe(countWords(reply))
        expect(plain, reply).not.toMatch(/\*\*|`/)
      })
    },
  )
})
