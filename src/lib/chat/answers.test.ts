import { describe, expect, test } from 'vitest'
import {
  latestArtifactAnswer,
  resolveAnswer,
  type AnswerScript,
} from '@/lib/chat/answers'
import { INTRO_ARTIFACT } from '@/lib/chat/artifacts'
import { INITIAL_CANVAS } from '@/lib/chat/tabs'
import {
  EMPTY_GENERATED,
  type AnswerPhase,
  type AnswerSource,
  type GeneratedAnswer,
  type Message,
} from '@/lib/chat/reducer'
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

describe('latestArtifactAnswer', () => {
  const assistant = (
    id: string,
    source: AnswerSource,
    phase: AnswerPhase = 'done',
  ): Message => ({
    kind: 'assistant',
    id,
    source,
    phase,
    stepsDone: 0,
    visibleWords: 0,
  })
  const user = (id: string): Message => ({ kind: 'user', id, text: 'hi' })
  const intro = assistant('a0', { kind: 'intro' })
  const projects = (id: string, phase?: AnswerPhase) =>
    assistant(
      id,
      { kind: 'intent', intentId: 'projects', artifact: 'projects' },
      phase,
    )

  test('picks the intro Summary when it is the only answer', () => {
    expect(latestArtifactAnswer([intro], CHAT)).toEqual({
      id: 'a0',
      artifact: INTRO_ARTIFACT,
    })
  })

  test('picks the newest answer with an artifact', () => {
    const messages = [intro, user('u1'), projects('a1')]
    expect(latestArtifactAnswer(messages, CHAT)).toEqual({
      id: 'a1',
      artifact: 'projects',
    })
  })

  test('skips a fallback answer at the end', () => {
    const messages = [
      intro,
      user('u1'),
      projects('a1'),
      user('u2'),
      assistant('a2', { kind: 'fallback' }),
    ]
    expect(latestArtifactAnswer(messages, CHAT)?.id).toBe('a1')
  })

  test('keeps the previous answer while a new one is still running', () => {
    const messages = [intro, user('u1'), projects('a1', 'streaming')]
    expect(latestArtifactAnswer(messages, CHAT)?.id).toBe('a0')
  })

  test('skips an intent that no longer resolves', () => {
    const missing = assistant('a1', {
      kind: 'intent',
      intentId: 'gone',
      artifact: 'projects',
    })
    expect(latestArtifactAnswer([intro, user('u1'), missing], CHAT)?.id).toBe(
      'a0',
    )
  })

  test('picks the last of several answers with artifacts', () => {
    const contact = assistant('a2', {
      kind: 'intent',
      intentId: 'contact',
      artifact: 'contact',
    })
    const messages = [intro, user('u1'), projects('a1'), user('u2'), contact]
    expect(latestArtifactAnswer(messages, CHAT)).toEqual({
      id: 'a2',
      artifact: 'contact',
    })
  })

  test('previews every real intent answered last, in each locale', () => {
    ;(['en', 'tr', 'fr'] as const).forEach((locale) => {
      const chat = getChat(locale)
      chat.intents.forEach((intent) => {
        const answer = assistant('a1', {
          kind: 'intent',
          intentId: intent.id,
          artifact: intent.artifact,
        })
        expect(latestArtifactAnswer([intro, user('u1'), answer], chat)).toEqual(
          { id: 'a1', artifact: intent.artifact },
        )
      })
    })
  })

  test('returns null with no answer that carries an artifact', () => {
    expect(latestArtifactAnswer([], CHAT)).toBeNull()
    expect(
      latestArtifactAnswer([assistant('a1', { kind: 'fallback' })], CHAT),
    ).toBeNull()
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
  const model = (
    id: string,
    answer: GeneratedAnswer = generated,
    phase: AnswerPhase = 'done',
  ): Message => ({
    kind: 'assistant',
    id,
    source: { kind: 'model' },
    phase,
    stepsDone: answer.steps.length,
    visibleWords: 0,
    generated: answer,
  })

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

  test('the latest finished model answer with a card is previewed', () => {
    const intro: Message = {
      kind: 'assistant',
      id: 'a0',
      source: { kind: 'intro' },
      phase: 'done',
      stepsDone: 0,
      visibleWords: 0,
    }
    const user: Message = { kind: 'user', id: 'u1', text: 'projects?' }
    expect(latestArtifactAnswer([intro, user, model('a1')], CHAT)).toEqual({
      id: 'a1',
      artifact: 'projects',
    })
    const noCard = model('a1', { ...generated, artifact: null })
    expect(latestArtifactAnswer([intro, user, noCard], CHAT)?.id).toBe('a0')
    const running = model('a1', generated, 'streaming')
    expect(latestArtifactAnswer([intro, user, running], CHAT)?.id).toBe('a0')
  })
})
