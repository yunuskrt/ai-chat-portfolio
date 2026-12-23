import { describe, expect, expectTypeOf, test } from 'vitest'
import { z } from 'zod'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import { LOCALES } from '@/i18n/locales'
import { listCommands } from '@/lib/chat/commands'
import { listAskNext, listChips } from '@/lib/chat/suggestions'
import { sortProjects } from '@/lib/content/derived'
import { isLocalized } from '@/lib/content/localize'
import {
  checkChat,
  getChat,
  getPortfolio,
  parseContent,
  resolveChat,
  resolvePortfolio,
} from '@/lib/content/load'
import {
  chatSchema,
  localizedSchema,
  portfolioSchema,
  type Chat,
  type Intent,
} from '@/lib/content/schemas'

const raw = portfolioSchema.parse(portfolioData)

const ACME = { id: 'acme', company: 'Acme', start: '2024-01', end: null }

const hasLocalized = (value: unknown): boolean => {
  if (isLocalized(value)) return true
  if (Array.isArray(value)) return value.some(hasLocalized)
  if (value && typeof value === 'object') {
    return Object.values(value).some(hasLocalized)
  }
  return false
}

describe('parseContent', () => {
  const schema = z.strictObject({ title: localizedSchema })

  test('returns the parsed data when it is valid', () => {
    const data = { title: { en: 'a', tr: 'b', fr: 'c' } }
    expect(parseContent(schema, data, 'sample.json')).toEqual(data)
  })

  test('returns the schema output, not the raw input', () => {
    const data = { title: { en: '  a  ', tr: 'b', fr: 'c' } }
    expect(parseContent(schema, data, 'sample.json').title.en).toBe('a')
  })

  test('throws with the file name and the issue path', () => {
    const data = { title: { en: 'a', fr: 'c' } }
    expect(() => parseContent(schema, data, 'sample.json')).toThrow(
      /Invalid content in sample\.json[\s\S]*title\.tr/,
    )
  })
})

describe('getPortfolio', () => {
  test.each(LOCALES)('resolves every localized field for %s', (locale) => {
    const portfolio = getPortfolio(locale)
    expect(portfolio.profile.headline).toBe(raw.profile.headline[locale])
    expect(portfolio.profile.role).toBe(raw.profile.role[locale])
    expect(portfolio.projects[0].summary).toBe(raw.projects[0].summary[locale])
    expect(hasLocalized(portfolio)).toBe(false)
  })

  test('keeps facts that are not localized', () => {
    const portfolio = getPortfolio('fr')
    expect(portfolio.profile.name).toBe(raw.profile.name)
    expect(portfolio.contact.email).toBe(raw.contact.email)
    expect(portfolio.experience[0].start).toBe(raw.experience[0].start)
  })

  test('sorts the real projects featured first without losing any', () => {
    const { projects } = getPortfolio('en')
    const sorted = sortProjects(projects)
    const featuredFlags = sorted.map((project) => project.featured === true)
    expect(sorted.map((project) => project.id).sort()).toEqual(
      projects.map((project) => project.id).sort(),
    )
    expect(featuredFlags).toEqual(
      [...featuredFlags].sort((a, b) => Number(b) - Number(a)),
    )
  })

  test('returns the same object for repeated calls', () => {
    expect(getPortfolio('tr')).toBe(getPortfolio('tr'))
  })

  test('exposes plain string types', () => {
    const portfolio = getPortfolio('en')
    expectTypeOf(portfolio.profile.headline).toEqualTypeOf<string>()
    expectTypeOf(portfolio.profile.cv).toEqualTypeOf<string>()
    expectTypeOf(portfolio.projects[0].overview).toEqualTypeOf<
      string | undefined
    >()
    expectTypeOf(portfolio.experience[0].end).toEqualTypeOf<string | null>()
  })
})

describe('resolvePortfolio cv', () => {
  const withCv = (cv: typeof raw.profile.cv) => ({
    ...raw,
    profile: { ...raw.profile, cv },
  })

  test('uses the English CV when there is only one', () => {
    for (const locale of LOCALES) {
      expect(getPortfolio(locale).profile.cv).toBe(raw.profile.cv.en)
    }
  })

  test('uses the locale CV and falls back to English', () => {
    const portfolio = withCv({ en: '/cv-en.pdf', tr: '/cv-tr.pdf' })
    expect(resolvePortfolio(portfolio, 'tr').profile.cv).toBe('/cv-tr.pdf')
    expect(resolvePortfolio(portfolio, 'fr').profile.cv).toBe('/cv-en.pdf')
  })

  test('resolves a CV in all three languages as a path, not as text', () => {
    const cv = { en: '/cv-en.pdf', tr: '/cv-tr.pdf', fr: '/cv-fr.pdf' }
    const portfolio = withCv(cv)
    for (const locale of LOCALES) {
      expect(resolvePortfolio(portfolio, locale).profile.cv).toBe(cv[locale])
    }
  })
})

describe('resolvePortfolio credentials', () => {
  const credential = {
    id: 'cert',
    name: 'Official Name',
    issuer: 'Official Issuer',
    date: '2025-01',
    purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
    skills: ['Python'],
    image: '/credentials/cert.webp',
  }
  const portfolio = {
    ...raw,
    certificates: [credential],
    badges: [{ ...credential, id: 'badge', level: 'Associate' }],
  }

  test.each(LOCALES)('translates only the purpose in %s', (locale) => {
    const { certificates, badges } = resolvePortfolio(portfolio, locale)
    expect(certificates[0]).toEqual({
      ...credential,
      purpose: `Why ${locale}`,
    })
    expect(badges[0]).toMatchObject({
      name: 'Official Name',
      level: 'Associate',
      purpose: `Why ${locale}`,
    })
  })
})

const L = (text: string) => ({
  en: `${text} en`,
  tr: `${text} tr`,
  fr: `${text} fr`,
})

const intent = (overrides: Partial<Intent> & Pick<Intent, 'id'>): Intent => ({
  artifact: 'contact',
  keywords: { en: ['mail'], tr: ['eposta'], fr: ['courriel'] },
  steps: [{ tool: 'read', arg: 'contact.json' }],
  reply: L(overrides.id),
  citations: [],
  ...overrides,
})

const sampleChat = (intents: Intent[]): Chat => ({
  avatar: '/assistant-avatar.png',
  intro: L('intro'),
  fallback: L('fallback'),
  help: { reply: L('help'), steps: [{ tool: 'list_commands', arg: '/' }] },
  intents,
})

const CONTENT = {
  profile: { spokenLanguages: [] },
  skills: [{}],
  experience: [ACME],
  projects: [],
  education: [{}],
  certificates: [],
  badges: [],
}

describe('checkChat', () => {
  test('accepts citations of rendered anchors', () => {
    const chat = sampleChat([
      intent({
        id: 'contact',
        citations: [{ artifact: 'contact', anchor: 'email' }],
      }),
      intent({
        id: 'experience',
        artifact: 'experience',
        citations: [{ artifact: 'experience', anchor: 'acme' }],
      }),
    ])
    expect(() => checkChat(chat, CONTENT)).not.toThrow()
  })

  test('lists every unknown anchor and the reserved /cv in one error', () => {
    const chat = sampleChat([
      intent({
        id: 'contact',
        slash: '/cv',
        citations: [{ artifact: 'contact', anchor: 'phone' }],
      }),
      intent({
        id: 'credentials',
        artifact: 'credentials',
        citations: [{ artifact: 'credentials', anchor: 'certificates' }],
      }),
    ])
    const run = () => checkChat(chat, CONTENT)
    expect(run).toThrow(/Invalid content in src\/content\/chat\.json/)
    expect(run).toThrow(/contact: \/cv is reserved/)
    expect(run).toThrow(/contact: contact has no anchor "phone"/)
    expect(run).toThrow(/credentials: credentials has no anchor "certificates"/)
  })

  test.each(['/help', '/theme', '/lang'])(
    'reserves %s for its built-in command',
    (slash) => {
      const chat = sampleChat([intent({ id: 'contact', slash })])
      expect(() => checkChat(chat, CONTENT)).toThrow(
        `contact: ${slash} is reserved for a built-in command`,
      )
    },
  )

  test('reserves built-in commands in a variant too', () => {
    const chat = sampleChat([
      intent({
        id: 'credentials',
        artifact: 'credentials',
        variants: [{ when: 'certificates', slash: '/help' }],
      }),
    ])
    expect(() => checkChat(chat, CONTENT)).toThrow(
      'credentials: /help is reserved for a built-in command',
    )
  })

  test('checks variant anchors only while the variant applies', () => {
    const chat = sampleChat([
      intent({
        id: 'credentials',
        artifact: 'credentials',
        citations: [{ artifact: 'credentials', anchor: 'education' }],
        variants: [
          {
            when: 'certificates',
            citations: [{ artifact: 'credentials', anchor: 'certificates' }],
          },
        ],
      }),
    ])
    expect(() => checkChat(chat, CONTENT)).not.toThrow()
    const withCertificate = {
      ...CONTENT,
      certificates: [{ id: 'cert', date: '2025-01' }],
    }
    expect(() => checkChat(chat, withCertificate)).not.toThrow()
    const noEducation = { ...withCertificate, education: [] }
    expect(() =>
      checkChat(
        sampleChat([intent({ ...chat.intents[0], variants: undefined })]),
        noEducation,
      ),
    ).toThrow(/credentials has no anchor "education"/)
  })

  test('skips the citations of an intent whose condition fails', () => {
    const chat = sampleChat([
      intent({
        id: 'ai-projects',
        artifact: 'projects',
        when: 'ai-projects',
        citations: [{ artifact: 'projects', anchor: 'gone' }],
      }),
    ])
    const withProject = { ...CONTENT, projects: [{ id: 'alpha' }] }
    expect(() => checkChat(chat, withProject)).not.toThrow()
  })

  test('skips the citations of intents for unavailable artifacts', () => {
    const chat = sampleChat([
      intent({
        id: 'projects',
        artifact: 'projects',
        citations: [{ artifact: 'projects', anchor: 'gone' }],
      }),
    ])
    expect(() => checkChat(chat, CONTENT)).not.toThrow()
  })
})

describe('resolveChat', () => {
  const chat = sampleChat([
    intent({ id: 'contact', chipLabel: L('chip'), chipOrder: 0 }),
    intent({ id: 'projects', artifact: 'projects' }),
    intent({ id: 'summary', artifact: 'summary', slash: '/summary' }),
  ])

  test('resolves one locale and keeps English keywords', () => {
    const resolved = resolveChat(chat, CONTENT, 'tr')
    expect(resolved.intro).toBe('intro tr')
    expect(resolved.fallback).toBe('fallback tr')
    expect(resolved.intents[0]).toMatchObject({
      id: 'contact',
      chipLabel: 'chip tr',
      chipOrder: 0,
      reply: 'contact tr',
      keywords: { local: ['eposta'], en: ['mail'] },
    })
  })

  test('drops intents for unavailable artifacts and keeps file order', () => {
    const ids = resolveChat(chat, CONTENT, 'fr').intents.map((i) => i.id)
    expect(ids).toEqual(['contact', 'summary'])
  })

  describe('an artifact whose lists are all empty', () => {
    const full = {
      profile: { spokenLanguages: [{}] },
      skills: [{}],
      experience: [ACME],
      projects: [{ id: 'alpha' }],
      education: [{}],
      certificates: [{ id: 'cert', date: '2025-01' }],
      badges: [],
    }
    const chatFor = (artifact: 'projects' | 'experience' | 'credentials') =>
      sampleChat([
        intent({
          id: artifact,
          artifact,
          chipLabel: L('chip'),
          chipOrder: 0,
          slash: `/${artifact}`,
        }),
        intent({ id: 'contact', slash: '/contact' }),
      ])

    test.each([
      ['projects', { projects: [] }],
      ['experience', { skills: [], experience: [] }],
      [
        'credentials',
        {
          certificates: [],
          badges: [],
          education: [],
          profile: { spokenLanguages: [] },
        },
      ],
    ] as const)(
      'drops %s with its chip, slash command and Ask next',
      (artifact, change) => {
        const kept = resolveChat(chatFor(artifact), full, 'en').intents
        expect(kept.map((i) => i.id)).toContain(artifact)

        const { intents } = resolveChat(
          chatFor(artifact),
          { ...full, ...change },
          'en',
        )
        expect(intents.map((i) => i.id)).toEqual(['contact'])
        expect(listChips(intents)).toEqual([])
        expect(
          listCommands(intents, 'en').map(({ command }) => command),
        ).not.toContain(`/${artifact}`)
        expect(listAskNext(intents).map((i) => i.id)).toEqual(['contact'])
      },
    )
  })

  test.each(LOCALES)('resolves the help answer to %s', (locale) => {
    expect(resolveChat(chat, CONTENT, locale).help).toEqual({
      reply: `help ${locale}`,
      steps: [{ tool: 'list_commands', arg: '/' }],
    })
  })

  test.each(LOCALES)('keeps the avatar path as is in %s', (locale) => {
    expect(resolveChat(chat, CONTENT, locale).avatar).toBe(
      '/assistant-avatar.png',
    )
  })

  test('uses the English list twice in English', () => {
    const { keywords } = resolveChat(chat, CONTENT, 'en').intents[0]
    expect(keywords).toEqual({ local: ['mail'], en: ['mail'] })
  })

  describe('content-derived parts', () => {
    const projects = [
      { id: 'alpha', featured: true },
      { id: 'beta', ai: true },
    ]
    const source = { ...CONTENT, projects }

    test('resolves derived citations to anchors', () => {
      const chat = sampleChat([
        intent({
          id: 'projects',
          artifact: 'projects',
          citations: [{ artifact: 'projects', derive: 'featured' }],
        }),
        intent({
          id: 'experience',
          artifact: 'experience',
          citations: [{ artifact: 'experience', derive: 'latest-role' }],
        }),
      ])
      const [shown, roles] = resolveChat(chat, source, 'en').intents
      expect(shown.citations).toEqual([
        { artifact: 'projects', anchor: 'alpha' },
      ])
      expect(roles.citations).toEqual([
        { artifact: 'experience', anchor: 'acme' },
      ])
    })

    test('drops an intent whose condition fails, with its follow-ups', () => {
      const chat = sampleChat([
        intent({
          id: 'ai-projects',
          artifact: 'projects',
          when: 'ai-projects',
        }),
        intent({
          id: 'contact',
          followUps: [{ intent: 'ai-projects', question: L('ai') }],
        }),
      ])
      const noAi = { ...CONTENT, projects: [{ id: 'alpha' }] }
      const hidden = resolveChat(chat, noAi, 'en').intents
      expect(hidden.map((i) => i.id)).toEqual(['contact'])
      expect(hidden[0].followUps).toEqual([])
      const shown = resolveChat(chat, source, 'en').intents
      expect(shown.map((i) => i.id)).toEqual(['ai-projects', 'contact'])
    })

    test.each(LOCALES)('applies a holding variant in %s', (locale) => {
      const chat = sampleChat([
        intent({
          id: 'credentials',
          artifact: 'credentials',
          chipLabel: L('education'),
          chipOrder: 0,
          variants: [{ when: 'certificates', chipLabel: L('both') }],
        }),
      ])
      const withCertificate = {
        ...CONTENT,
        certificates: [{ id: 'cert', date: '2025-01' }],
      }
      const [plain] = resolveChat(chat, CONTENT, locale).intents
      const [both] = resolveChat(chat, withCertificate, locale).intents
      expect(plain.chipLabel).toBe(`education ${locale}`)
      expect(both.chipLabel).toBe(`both ${locale}`)
      expect(both).not.toHaveProperty('variants')
    })

    test('adds company names to both keyword lists once', () => {
      const chat = sampleChat([
        intent({
          id: 'experience',
          artifact: 'experience',
          keywords: { en: ['work', 'acme'], tr: ['iş'], fr: ['travail'] },
          keywordsFrom: 'companies',
        }),
      ])
      const [tr] = resolveChat(chat, CONTENT, 'tr').intents
      expect(tr.keywords).toEqual({
        local: ['iş', 'acme'],
        en: ['work', 'acme'],
      })
      expect(tr).not.toHaveProperty('keywordsFrom')
    })
  })

  describe('follow-ups', () => {
    const asking = sampleChat([
      intent({
        id: 'contact',
        followUps: [
          { intent: 'projects', question: L('built') },
          { intent: 'summary', question: L('who') },
        ],
      }),
      intent({ id: 'projects', artifact: 'projects' }),
      intent({ id: 'summary', artifact: 'summary' }),
    ])

    test.each(LOCALES)('resolves each question to %s', (locale) => {
      const full = { ...CONTENT, projects: [{ id: 'alpha' }] }
      const [contact] = resolveChat(asking, full, locale).intents
      expect(contact.followUps).toEqual([
        { intent: 'projects', question: `built ${locale}` },
        { intent: 'summary', question: `who ${locale}` },
      ])
    })

    test('drops a follow-up whose intent was dropped', () => {
      const [contact] = resolveChat(asking, CONTENT, 'en').intents
      expect(contact.followUps).toEqual([
        { intent: 'summary', question: 'who en' },
      ])
    })

    test('gives an empty list to an intent without follow-ups', () => {
      const summary = resolveChat(asking, CONTENT, 'en').intents.at(-1)
      expect(summary?.followUps).toEqual([])
    })
  })
})

describe('getChat', () => {
  test.each(LOCALES)('resolves the real chat for %s', (locale) => {
    const resolved = getChat(locale)
    expect(typeof resolved.intro).toBe('string')
    expect(hasLocalized(resolved)).toBe(false)
    resolved.intents.forEach((item) => {
      expect(typeof item.reply).toBe('string')
      expect(item.keywords.en.length).toBeGreaterThan(0)
      expect(item.keywords.local.length).toBeGreaterThan(0)
    })
  })

  test('reads certificates only once one exists', () => {
    const chat = chatSchema.parse(chatData)
    const certificate = {
      id: 'cert',
      name: 'Cert',
      issuer: 'Issuer',
      date: '2026-01',
      verifyUrl: 'https://example.com/verify',
      purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
      skills: ['Python'],
      image: '/credentials/cert.webp',
    }
    const credentials = (certificates: (typeof certificate)[]) =>
      resolveChat(chat, { ...raw, certificates }, 'en').intents.find(
        (item) => item.id === 'credentials',
      )
    const readsCertificates = (certificates: (typeof certificate)[]) =>
      credentials(certificates)?.steps.some((step) =>
        step.arg.includes('certificates'),
      )
    expect(credentials([])?.slash).toBeUndefined()
    expect(readsCertificates([])).toBe(false)
    expect(credentials([certificate])?.slash).toBe('/certs')
    expect(readsCertificates([certificate])).toBe(true)
  })

  test('caches per locale', () => {
    expect(getChat('tr')).toBe(getChat('tr'))
    expect(getChat('tr')).not.toBe(getChat('fr'))
  })
})
