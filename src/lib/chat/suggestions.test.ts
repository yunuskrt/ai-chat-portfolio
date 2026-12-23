import { describe, expect, test } from 'vitest'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import { LOCALES } from '@/i18n/locales'
import {
  EMPTY_GENERATED,
  type AnswerPhase,
  type Message,
} from '@/lib/chat/reducer'
import type { ArtifactId } from '@/lib/content/schemas'
import {
  ASK_NEXT,
  FALLBACK_CHIP_COUNT,
  fallbackChips,
  listAskNext,
  listChips,
  listFollowUps,
} from '@/lib/chat/suggestions'
import { getChat, getPortfolio, resolveChat } from '@/lib/content/load'
import { chatSchema, portfolioSchema } from '@/lib/content/schemas'

const ids = (chips: { id: string }[]) => chips.map(({ id }) => id)

// the AI projects intent shows only while the content has an AI project
const AI_PROJECTS = getPortfolio('en').projects.some(({ ai }) => ai)
  ? ['ai-projects']
  : []
const PROJECTS_SLOT = AI_PROJECTS[0] ?? 'projects'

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
      ...AI_PROJECTS,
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
    expect(ids(chips)).toEqual(
      [...AI_PROJECTS, 'projects', 'experience', 'skills'].slice(
        0,
        FALLBACK_CHIP_COUNT,
      ),
    )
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

  test('keeps the whole intent and names its slot', () => {
    const [ask] = listAskNext([{ id: 'projects', reply: 'R' }])
    expect(ask).toEqual({ id: 'projects', reply: 'R', slot: 'projects' })
  })

  test('fills the projects slot with AI projects while they show', () => {
    const asks = listAskNext([{ id: 'projects' }, { id: 'ai-projects' }])
    expect(asks).toEqual([{ id: 'ai-projects', slot: 'projects' }])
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
      PROJECTS_SLOT,
      'experience',
      'contact',
    ])
  })

  test.each(LOCALES)('finds every Ask next intent for %s', (locale) => {
    expect(ids(listAskNext(getChat(locale).intents))).toEqual([
      PROJECTS_SLOT,
      ...ASK_NEXT.slice(1),
    ])
  })
})

describe('listFollowUps', () => {
  const INTENTS = [
    {
      id: 'projects',
      artifact: 'projects' as const,
      chipLabel: 'Projects',
      followUps: [
        { intent: 'experience', question: 'Where?' },
        { intent: 'contact', question: 'How?' },
      ],
    },
    {
      id: 'experience',
      artifact: 'experience' as const,
      followUps: [
        { intent: 'projects', question: 'What?' },
        { intent: 'contact', question: 'How?' },
      ],
    },
    {
      id: 'contact',
      artifact: 'contact' as const,
      followUps: [{ intent: 'projects', question: 'What?' }],
    },
  ]

  const INTRO: Message = {
    kind: 'assistant',
    id: 'm0',
    source: { kind: 'intro' },
    phase: 'done',
    stepsDone: 0,
    visibleWords: 0,
  }

  const answer = (
    id: string,
    intentId: string,
    phase: AnswerPhase = 'done',
  ): Message => ({
    kind: 'assistant',
    id,
    source: { kind: 'intent', intentId, artifact: 'projects' },
    phase,
    stepsDone: 0,
    visibleWords: 0,
  })

  const question = (id: string): Message => ({ kind: 'user', id, text: 'q' })

  const labels = (messages: Message[]) =>
    listFollowUps(messages, INTENTS)?.chips.map((chip) => chip.chipLabel)

  test('lists the follow-ups of the finished answer, in file order', () => {
    const followUps = listFollowUps(
      [INTRO, question('m1'), answer('m2', 'projects')],
      INTENTS,
    )
    expect(followUps?.messageId).toBe('m2')
    expect(
      followUps?.chips.map(({ id, chipLabel }) => [id, chipLabel]),
    ).toEqual([
      ['experience', 'Where?'],
      ['contact', 'How?'],
    ])
  })

  test('gives the target intent the question as its chip label', () => {
    const chip = listFollowUps(
      [question('m1'), answer('m2', 'experience')],
      INTENTS,
    )?.chips[0]
    expect(chip).toMatchObject({ id: 'projects', chipLabel: 'What?' })
  })

  test('shows nothing on the intro alone', () => {
    expect(listFollowUps([INTRO], INTENTS)).toBeNull()
  })

  test.each(['steps', 'streaming'] as const)(
    'shows nothing while the answer is in %s',
    (phase) => {
      const messages = [
        question('m1'),
        answer('m2', 'projects'),
        question('m3'),
        answer('m4', 'experience', phase),
      ]
      expect(listFollowUps(messages, INTENTS)).toBeNull()
    },
  )

  test('shows nothing after a fallback, even with older answers', () => {
    const fallback: Message = {
      ...INTRO,
      id: 'm4',
      source: { kind: 'fallback' },
    }
    const messages = [question('m1'), answer('m2', 'projects'), question('m3')]
    expect(listFollowUps([...messages, fallback], INTENTS)).toBeNull()
  })

  test('shows nothing while the newest question waits for its answer', () => {
    const messages = [question('m1'), answer('m2', 'projects'), question('m3')]
    expect(listFollowUps(messages, INTENTS)).toBeNull()
  })

  test('skips intents already answered in the conversation', () => {
    const messages = [
      question('m1'),
      answer('m2', 'contact'),
      question('m3'),
      answer('m4', 'projects'),
    ]
    expect(labels(messages)).toEqual(['Where?'])
  })

  test('shows nothing once every follow-up was answered', () => {
    const messages = [
      question('m1'),
      answer('m2', 'projects'),
      question('m3'),
      answer('m4', 'contact'),
    ]
    expect(listFollowUps(messages, INTENTS)).toBeNull()
  })

  test('skips a follow-up whose intent is missing', () => {
    const intents = [
      {
        id: 'projects',
        artifact: 'projects' as const,
        followUps: [{ intent: 'gone', question: 'Gone?' }],
      },
    ]
    expect(listFollowUps([answer('m1', 'projects')], intents)).toBeNull()
  })

  test.each(LOCALES)(
    'lists the real follow-ups of Projects in %s',
    (locale) => {
      const { intents } = getChat(locale)
      const followUps = listFollowUps([answer('m1', 'projects')], intents)
      expect(followUps?.chips.map(({ id }) => id)).toEqual([
        'experience',
        'skills',
        'contact',
      ])
    },
  )

  test('does not count the intro Summary card as an answer to summary', () => {
    const { intents } = getChat('en')
    const messages = [INTRO, question('m1'), answer('m2', 'contact')]
    const followUps = listFollowUps(messages, intents)
    expect(followUps?.chips.map(({ id }) => id)).toContain('summary')
  })

  const modelAnswer = (
    id: string,
    artifact: ArtifactId | null,
    phase: AnswerPhase = 'done',
  ): Message => ({
    kind: 'assistant',
    id,
    source: { kind: 'model' },
    phase,
    stepsDone: 0,
    visibleWords: 0,
    generated: { ...EMPTY_GENERATED, reply: 'Text.', artifact },
  })

  test('a model answer takes the follow-ups of its artifact intent', () => {
    const messages = [question('m1'), modelAnswer('m2', 'projects')]
    expect(labels(messages)).toEqual(['Where?', 'How?'])
  })

  test('a model answer without an artifact has no follow-ups', () => {
    expect(listFollowUps([modelAnswer('m1', null)], INTENTS)).toBeNull()
  })

  test('a running model answer has no follow-ups', () => {
    const running = modelAnswer('m1', 'projects', 'streaming')
    expect(listFollowUps([running], INTENTS)).toBeNull()
  })

  test('a model answer prefers the intent named after its artifact', () => {
    const intents = [
      {
        id: 'ai-projects',
        artifact: 'projects' as const,
        followUps: [{ intent: 'contact', question: 'AI?' }],
      },
      ...INTENTS,
    ]
    const messages = [question('m1'), modelAnswer('m2', 'projects')]
    const followUps = listFollowUps(messages, intents)
    expect(followUps?.chips.map(({ chipLabel }) => chipLabel)).toEqual([
      'Where?',
      'How?',
    ])
  })

  test('a model answer counts as answering its artifact intent', () => {
    const messages = [
      question('m1'),
      modelAnswer('m2', 'contact'),
      question('m3'),
      answer('m4', 'projects'),
    ]
    expect(labels(messages)).toEqual(['Where?'])
  })
})
