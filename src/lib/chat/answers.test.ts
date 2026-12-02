import { describe, expect, test } from 'vitest'
import { resolveAnswer, type AnswerScript } from '@/lib/chat/answers'
import { INTRO_ARTIFACT } from '@/lib/chat/artifacts'
import { INITIAL_CANVAS } from '@/lib/chat/tabs'
import { getChat } from '@/lib/content/load'

const PROJECT_STEPS = [
  { tool: 'search_knowledge', arg: 'projects' },
  { tool: 'render', arg: 'projects.tsx' },
]

const CHAT: AnswerScript = {
  intro: 'Hi, I am the intro.',
  fallback: 'I only answer from my portfolio.',
  intents: [
    {
      id: 'projects',
      reply: 'Here are my **projects**.',
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: 'lineup' }],
      steps: PROJECT_STEPS,
    },
    {
      id: 'contact',
      reply: 'Reach me here.',
      artifact: 'contact',
      citations: [],
      steps: [{ tool: 'render', arg: 'contact.tsx' }],
    },
  ],
}

describe('resolveAnswer', () => {
  test('the intro carries the Summary card, no citations and no steps', () => {
    expect(resolveAnswer({ kind: 'intro' }, CHAT)).toEqual({
      reply: CHAT.intro,
      artifact: 'summary',
      citations: [],
      steps: [],
    })
  })

  test('the intro card is the tab open on load', () => {
    expect(INITIAL_CANVAS.active).toBe(INTRO_ARTIFACT)
  })

  test('the fallback carries no artifact, citations or steps', () => {
    expect(resolveAnswer({ kind: 'fallback' }, CHAT)).toEqual({
      reply: CHAT.fallback,
      artifact: null,
      citations: [],
      steps: [],
    })
  })

  test('an intent returns its own reply, artifact and citations', () => {
    expect(
      resolveAnswer(
        { kind: 'intent', intentId: 'projects', artifact: 'projects' },
        CHAT,
      ),
    ).toEqual({
      reply: 'Here are my **projects**.',
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: 'lineup' }],
      steps: PROJECT_STEPS,
    })
    expect(
      resolveAnswer(
        { kind: 'intent', intentId: 'contact', artifact: 'contact' },
        CHAT,
      ).reply,
    ).toBe('Reach me here.')
  })

  test('an unknown intent id gives the fallback answer', () => {
    expect(
      resolveAnswer(
        { kind: 'intent', intentId: 'missing', artifact: 'projects' },
        CHAT,
      ),
    ).toEqual({
      reply: CHAT.fallback,
      artifact: null,
      citations: [],
      steps: [],
    })
  })

  test('every real intent resolves to itself in each locale', () => {
    ;(['en', 'tr', 'fr'] as const).forEach((locale) => {
      const chat = getChat(locale)
      chat.intents.forEach((intent) => {
        const answer = resolveAnswer(
          { kind: 'intent', intentId: intent.id, artifact: intent.artifact },
          chat,
        )
        expect(answer.reply).toBe(intent.reply)
        expect(answer.artifact).toBe(intent.artifact)
        expect(answer.steps).toBe(intent.steps)
      })
    })
  })
})
