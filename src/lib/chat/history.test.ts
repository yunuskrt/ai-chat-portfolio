import { describe, expect, test } from 'vitest'
import {
  MAX_HISTORY_CHARS,
  MAX_MESSAGE_CHARS,
  MAX_TURNS,
  chatRequestSchema,
} from '@/lib/agent/protocol'
import type { AnswerScript } from '@/lib/chat/answers'
import { buildHistory } from '@/lib/chat/history'
import {
  EMPTY_GENERATED,
  INITIAL_WORKSPACE,
  type AnswerPhase,
  type AnswerSource,
  type Message,
} from '@/lib/chat/reducer'

const CHAT: AnswerScript = {
  intro: 'Hi, I am the intro.',
  fallback: 'I only answer from my portfolio.',
  help: { reply: 'Every command.', steps: [] },
  intents: [
    {
      id: 'projects',
      reply: 'Here are my **projects**.',
      artifact: 'projects',
      citations: [],
      steps: [],
    },
  ],
}

const PROJECTS: AnswerSource = {
  kind: 'intent',
  intentId: 'projects',
  artifact: 'projects',
}

let count = 0
const user = (text: string): Message => ({
  kind: 'user',
  id: `u${count++}`,
  text,
})
const answer = (
  source: AnswerSource,
  phase: AnswerPhase = 'done',
  reply = 'I built two apps.',
): Message => ({
  kind: 'assistant',
  id: `a${count++}`,
  source,
  phase,
  stepsDone: 0,
  visibleWords: 0,
  ...(source.kind === 'model' && {
    generated: { ...EMPTY_GENERATED, reply },
  }),
})

const INTRO = INITIAL_WORKSPACE.messages

describe('buildHistory', () => {
  test('the intro alone sends only the new question', () => {
    expect(buildHistory(INTRO, CHAT, '  Who are you?  ')).toEqual([
      { role: 'user', content: 'Who are you?' },
    ])
  })

  test('keeps prewritten and generated answers with their questions', () => {
    const messages = [
      ...INTRO,
      user('/projects'),
      answer(PROJECTS),
      user('Which one used AI?'),
      answer({ kind: 'model' }),
    ]
    expect(buildHistory(messages, CHAT, 'Tell me more')).toEqual([
      { role: 'user', content: '/projects' },
      { role: 'assistant', content: 'Here are my **projects**.' },
      { role: 'user', content: 'Which one used AI?' },
      { role: 'assistant', content: 'I built two apps.' },
      { role: 'user', content: 'Tell me more' },
    ])
  })

  test('leaves out help and fallback answers with their questions', () => {
    const messages = [
      ...INTRO,
      user('/help'),
      answer({ kind: 'help' }),
      user('weather?'),
      answer({ kind: 'fallback' }),
    ]
    expect(buildHistory(messages, CHAT, 'Projects?')).toEqual([
      { role: 'user', content: 'Projects?' },
    ])
  })

  test('leaves out an unfinished or empty answer', () => {
    const messages = [
      user('first'),
      answer({ kind: 'model' }, 'streaming'),
      user('second'),
      answer({ kind: 'model' }, 'done', '   '),
    ]
    expect(buildHistory(messages, CHAT, 'third')).toHaveLength(1)
  })

  test('keeps the newest turns, starting with a question', () => {
    const messages = Array.from({ length: 8 }, (_, i) => [
      user(`q${i}`),
      answer({ kind: 'model' }, 'done', `a${i}`),
    ]).flat()
    const history = buildHistory(messages, CHAT, 'last')
    expect(history.length).toBeLessThanOrEqual(MAX_TURNS)
    expect(history[0]).toEqual({ role: 'user', content: 'q4' })
    expect(history.at(-1)).toEqual({ role: 'user', content: 'last' })
  })

  test('clips long texts so the request stays valid', () => {
    const messages = [
      user('q'.repeat(MAX_MESSAGE_CHARS + 50)),
      answer({ kind: 'model' }, 'done', 'a'.repeat(MAX_HISTORY_CHARS + 50)),
    ]
    const history = buildHistory(messages, CHAT, 'n'.repeat(900))
    expect(history[0].content).toHaveLength(MAX_MESSAGE_CHARS)
    expect(history[1].content).toHaveLength(MAX_HISTORY_CHARS)
    expect(history[2].content).toHaveLength(MAX_MESSAGE_CHARS)
    expect(
      chatRequestSchema.safeParse({ locale: 'en', messages: history }).success,
    ).toBe(true)
  })
})
