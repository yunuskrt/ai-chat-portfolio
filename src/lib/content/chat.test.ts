import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import chat from '@/content/chat.json'
import portfolio from '@/content/portfolio.json'
import { LOCALES } from '@/i18n/locales'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import { listCommands } from '@/lib/chat/commands'
import { matchInput } from '@/lib/chat/matcher'
import { listChips } from '@/lib/chat/suggestions'
import { meetsCondition } from '@/lib/content/chat-derive'
import { checkChat, getChat, resolveChat } from '@/lib/content/load'
import {
  chatSchema,
  intentSlashes,
  portfolioSchema,
} from '@/lib/content/schemas'

const parsed = chatSchema.parse(chat)
const content = portfolioSchema.parse(portfolio)

const withAiProject = {
  ...content,
  projects: content.projects.map((project, index) =>
    index === 0 ? { ...project, ai: true } : project,
  ),
}

const withBadge = {
  ...content,
  badges: [
    {
      id: 'badge',
      name: 'Badge',
      issuer: 'Issuer',
      date: '2025-03',
      purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
      skills: ['AWS'],
      image: '/credentials/badge.webp',
    },
  ],
}

const WORD_EDGE = '[^\\p{L}\\p{N}]'

const namesFact = (text: string, fact: string) =>
  new RegExp(
    `(^|${WORD_EDGE})${fact.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(${WORD_EDGE}|$)`,
    'iu',
  ).test(text)

const SLASH_COMMANDS = [
  '/summary',
  '/projects',
  '/experience',
  '/certs',
  '/badges',
  '/contact',
  '/all',
]

describe('chat.json', () => {
  test('matches the chat schema', () => {
    const result = chatSchema.safeParse(chat)
    const issues = result.success ? '' : z.prettifyError(result.error)
    expect(issues).toBe('')
  })

  test('cites only anchors the portfolio renders', () => {
    expect(() =>
      checkChat(parsed, portfolioSchema.parse(portfolio)),
    ).not.toThrow()
  })

  test('has exactly the slash commands of the spec, without /cv', () => {
    const slashes = parsed.intents.flatMap(intentSlashes)
    expect([...slashes].sort()).toEqual([...SLASH_COMMANDS].sort())
  })

  test('keeps Contact one tap away as a chip and /contact', () => {
    const contact = parsed.intents.find((intent) => intent.id === 'contact')
    expect(contact?.artifact).toBe('contact')
    expect(contact?.slash).toBe('/contact')
    expect(contact?.chipLabel).toBeDefined()
  })

  test('gives every chip a label and a unique order', () => {
    const chips = parsed.intents.filter(
      (intent) => intent.chipOrder !== undefined,
    )
    expect(chips.every((intent) => intent.chipLabel)).toBe(true)
    const orders = chips.map((intent) => intent.chipOrder)
    expect(new Set(orders).size).toBe(orders.length)
  })

  test.each(LOCALES)('has keywords and a reply in %s', (locale) => {
    parsed.intents.forEach((intent) => {
      expect(intent.keywords[locale].length).toBeGreaterThan(0)
      expect(intent.reply[locale].trim()).not.toBe('')
    })
    expect(parsed.intro[locale].trim()).not.toBe('')
    expect(parsed.fallback[locale].trim()).not.toBe('')
    expect(parsed.help.reply[locale].trim()).not.toBe('')
  })

  test('keeps every intent whose sections and condition hold', () => {
    const shown = parsed.intents.filter(
      ({ when }) => when === undefined || meetsCondition(when, content),
    )
    expect(getChat('en').intents.map((intent) => intent.id)).toEqual(
      shown.map((intent) => intent.id),
    )
  })

  test('ends every intent by rendering its own artifact file', () => {
    parsed.intents.forEach(({ id, artifact, steps }) => {
      expect(steps.at(-1), id).toEqual({
        tool: 'render',
        arg: ARTIFACT_FILES[artifact],
      })
    })
  })

  test.each(LOCALES)('gives no keyword to two intents in %s', (locale) => {
    const owners = new Map<string, string>()
    parsed.intents.forEach(({ id, keywords }) => {
      keywords[locale].forEach((keyword) => {
        const key = keyword.toLocaleLowerCase(locale)
        expect(owners.get(key), `${key} in ${id}`).toBeUndefined()
        owners.set(key, id)
      })
    })
  })

  test('gives every intent follow-ups to other intents', () => {
    parsed.intents.forEach(({ id, followUps = [] }) => {
      expect(followUps.length, id).toBeGreaterThan(0)
    })
  })

  test.each(LOCALES)('keeps every follow-up in %s', (locale) => {
    getChat(locale).intents.forEach(({ id, followUps }) => {
      const source = parsed.intents.find((intent) => intent.id === id)
      expect(followUps, id).toHaveLength(source?.followUps?.length ?? 0)
      followUps.forEach(({ question }) => expect(question).toMatch(/\?$/))
    })
  })

  test('translates every reply instead of copying English', () => {
    const texts = [
      parsed.intro,
      parsed.fallback,
      parsed.help.reply,
      ...parsed.intents.map((intent) => intent.reply),
      ...parsed.intents.flatMap(({ followUps = [] }) =>
        followUps.map(({ question }) => question),
      ),
    ]
    texts.forEach((text) => {
      expect(text.tr).not.toBe(text.en)
      expect(text.fr).not.toBe(text.en)
    })
  })

  test('states no counts in replies, since figures are derived', () => {
    parsed.intents.forEach(({ id, reply }) => {
      LOCALES.forEach((locale) =>
        expect(reply[locale], `${id} ${locale}`).not.toMatch(/\d/),
      )
    })
  })

  test('shows the AI intent first only while a project is AI', () => {
    const ids = (source: typeof content) =>
      resolveChat(parsed, source, 'en').intents.map((intent) => intent.id)
    const noAi = {
      ...content,
      projects: content.projects.map((project) => ({ ...project, ai: false })),
    }
    expect(ids(noAi)).not.toContain('ai-projects')
    expect(ids(withAiProject)[0]).toBe('ai-projects')
  })

  test.each(LOCALES)(
    'sends every AI keyword to the AI intent in %s',
    (locale) => {
      const { intents } = resolveChat(parsed, withAiProject, locale)
      const ai = intents.find((intent) => intent.id === 'ai-projects')
      ai?.keywords.local.forEach((keyword) => {
        const match = matchInput(keyword, intents, locale)
        expect(match.kind === 'intent' && match.intent.id, keyword).toBe(
          'ai-projects',
        )
      })
    },
  )

  test('names certificates in the credentials chip once one exists', () => {
    const certificate = {
      id: 'cert',
      name: 'Certificate',
      issuer: 'Issuer',
      date: '2024-02',
      verifyUrl: 'https://issuer.example/verify/1',
      purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
      skills: ['Python'],
      image: '/credentials/cert.webp',
    }
    const chip = (source: typeof content) =>
      resolveChat(parsed, source, 'en').intents.find(
        (intent) => intent.id === 'credentials',
      )
    const none = chip({ ...content, certificates: [] })
    expect(none?.citations).not.toContainEqual({
      artifact: 'credentials',
      anchor: 'certificates',
    })
    const withCertificate = chip({ ...content, certificates: [certificate] })
    expect(withCertificate?.chipLabel).not.toBe(none?.chipLabel)
    expect(withCertificate?.citations).toContainEqual({
      artifact: 'credentials',
      anchor: 'certificates',
    })
  })

  test('offers badges as a chip and /badges only while a badge exists', () => {
    const intents = (source: typeof content) =>
      resolveChat(parsed, source, 'en').intents
    const chips = (source: typeof content) =>
      listChips(intents(source)).map((intent) => intent.id)
    const commands = (source: typeof content) =>
      listCommands(intents(source), 'en').map(({ command }) => command)

    expect(chips(content)).not.toContain('badges')
    expect(commands(content)).not.toContain('/badges')
    expect(matchInput('/badges', intents(content), 'en')).toEqual({
      kind: 'fallback',
    })

    expect(chips(withBadge)).toContain('badges')
    expect(chips(withBadge).at(-1)).toBe('contact')
    expect(commands(withBadge)).toContain('/badges')
    const match = matchInput('/badges', intents(withBadge), 'en')
    expect(match.kind === 'intent' && match.intent.id).toBe('badges')
  })

  test.each(LOCALES)('sends every badge keyword to badges in %s', (locale) => {
    const { intents } = resolveChat(parsed, withBadge, locale)
    const intent = intents.find(({ id }) => id === 'badges')
    expect(intent).toBeDefined()
    intent?.keywords.local.forEach((keyword) => {
      const match = matchInput(keyword, intents, locale)
      expect(match.kind === 'intent' && match.intent.id, keyword).toBe('badges')
    })
  })

  test('names no project, role or company from the portfolio', () => {
    const facts = [
      ...content.projects.flatMap(({ id, title }) => [id, title]),
      ...content.experience.flatMap(({ id, company }) => [id, company]),
    ]
    const texts = [
      parsed.intro,
      parsed.fallback,
      parsed.help.reply,
      ...parsed.intents.flatMap(({ reply, chipLabel, followUps = [] }) => [
        reply,
        ...(chipLabel ? [chipLabel] : []),
        ...followUps.map(({ question }) => question),
      ]),
      ...parsed.intents.flatMap(({ variants = [] }) =>
        variants.flatMap(({ reply, chipLabel }) =>
          [reply, chipLabel].filter((text) => text !== undefined),
        ),
      ),
    ].flatMap((text) => LOCALES.map((locale) => text[locale]))
    const words = parsed.intents.flatMap(
      ({ keywords, citations, variants }) => [
        ...LOCALES.flatMap((locale) => keywords[locale]),
        ...[
          ...citations,
          ...(variants ?? []).flatMap((v) => v.citations ?? []),
        ].flatMap((citation) =>
          'anchor' in citation ? [citation.anchor] : [],
        ),
      ],
    )
    facts.forEach((fact) => {
      texts.forEach((text) => expect(namesFact(text, fact), text).toBe(false))
      words.forEach((word) =>
        expect(word.toLowerCase(), fact).not.toBe(fact.toLowerCase()),
      )
    })
  })
})
