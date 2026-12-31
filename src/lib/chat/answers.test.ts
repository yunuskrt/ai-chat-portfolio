import { describe, expect, test } from 'vitest'
import { resolveAnswer, type AnswerScript } from '@/lib/chat/answers'
import { INITIAL_CANVAS } from '@/lib/chat/tabs'
import { EMPTY_GENERATED, type GeneratedAnswer } from '@/lib/chat/reducer'
import { getChat } from '@/lib/content/load'

const PROJECT_STEPS = [
  { tool: 'search_knowledge', arg: 'projects' },
  { tool: 'render', arg: 'projects.tsx' },
]

const CHAT: AnswerScript = {
  intro: 'Hi, I am the intro.',
  fallback: 'I only answer from my portfolio.',
  help: {
    reply: 'Here is every command.',
    steps: [{ tool: 'list_commands', arg: '/' }],
  },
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
    expect(resolveAnswer({ source: { kind: 'intro' } }, CHAT)).toEqual({
      reply: CHAT.intro,
      artifact: 'summary',
      citations: [],
      steps: [],
      focus: null,
    })
  })

  test('no tab opens on load, even for the intro card', () => {
    expect(INITIAL_CANVAS.active).toBeNull()
  })

  test('the fallback carries no artifact, citations or steps', () => {
    expect(resolveAnswer({ source: { kind: 'fallback' } }, CHAT)).toEqual({
      reply: CHAT.fallback,
      artifact: null,
      citations: [],
      steps: [],
      focus: null,
    })
  })

  test('help carries its reply and steps, with no artifact or citations', () => {
    expect(resolveAnswer({ source: { kind: 'help' } }, CHAT)).toEqual({
      reply: CHAT.help.reply,
      artifact: null,
      citations: [],
      steps: CHAT.help.steps,
      focus: null,
    })
  })

  test('an intent returns its own reply, artifact and citations', () => {
    expect(
      resolveAnswer(
        {
          source: {
            kind: 'intent',
            intentId: 'projects',
            artifact: 'projects',
          },
        },
        CHAT,
      ),
    ).toEqual({
      reply: 'Here are my **projects**.',
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: 'lineup' }],
      steps: PROJECT_STEPS,
      focus: null,
    })
    expect(
      resolveAnswer(
        {
          source: { kind: 'intent', intentId: 'contact', artifact: 'contact' },
        },
        CHAT,
      ).reply,
    ).toBe('Reach me here.')
  })

  test('an unknown intent id gives the fallback answer', () => {
    expect(
      resolveAnswer(
        {
          source: { kind: 'intent', intentId: 'missing', artifact: 'projects' },
        },
        CHAT,
      ),
    ).toEqual({
      reply: CHAT.fallback,
      artifact: null,
      citations: [],
      steps: [],
      focus: null,
    })
  })

  test('every real intent resolves to itself in each locale', () => {
    ;(['en', 'tr', 'fr'] as const).forEach((locale) => {
      const chat = getChat(locale)
      chat.intents.forEach((intent) => {
        const answer = resolveAnswer(
          {
            source: {
              kind: 'intent',
              intentId: intent.id,
              artifact: intent.artifact,
            },
          },
          chat,
        )
        expect(answer.reply).toBe(intent.reply)
        expect(answer.artifact).toBe(intent.artifact)
        expect(answer.steps).toBe(intent.steps)
      })
    })
  })
})

describe('generated answers', () => {
  const generated: GeneratedAnswer = {
    ...EMPTY_GENERATED,
    steps: [{ tool: 'read', arg: 'projects.json' }],
    durations: [120],
    workMs: 400,
    reply: 'I built **two** apps.',
    artifact: 'projects',
    citations: [{ artifact: 'projects', anchor: 'lineup' }],
    focus: 'lineup',
  }
  test('a model answer resolves to what it received, with its focus', () => {
    expect(
      resolveAnswer({ source: { kind: 'model' }, generated }, CHAT),
    ).toEqual({
      reply: generated.reply,
      artifact: 'projects',
      citations: generated.citations,
      steps: generated.steps,
      focus: 'lineup',
    })
  })

  test('a model answer with nothing received yet is empty', () => {
    expect(resolveAnswer({ source: { kind: 'model' } }, CHAT)).toEqual({
      reply: '',
      artifact: null,
      citations: [],
      steps: [],
      focus: null,
    })
  })
})
