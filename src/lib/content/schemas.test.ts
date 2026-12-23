import { describe, expect, test } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import {
  chatSchema,
  localizedSchema,
  MAX_FOLLOW_UPS,
  portfolioSchema,
} from '@/lib/content/schemas'

const l = (value: string) => ({
  en: `${value} en`,
  tr: `${value} tr`,
  fr: `${value} fr`,
})

const validPortfolio = () => ({
  profile: {
    name: 'Sample Person',
    fullName: 'Sample Middle Person',
    headline: l('headline'),
    role: l('role'),
    location: l('location'),
    pitch: l('pitch'),
    bio: l('bio'),
    photo: '/photo.jpeg',
    cv: { en: '/cv.pdf' },
    spokenLanguages: [{ name: l('language'), level: l('level') }],
    interests: [l('interest')],
  },
  skills: [
    { area: l('area one'), primary: true, items: ['Tool A'] },
    { area: l('area two'), items: ['Tool B', 'Tool C'] },
  ],
  experience: [
    {
      id: 'company',
      company: 'Company',
      url: 'https://company.example',
      role: l('role'),
      type: l('type'),
      start: '2023-01',
      end: null,
      location: l('location'),
      summary: l('summary'),
      highlights: [l('highlight')],
      tags: ['Tag'],
    },
  ],
  projects: [
    {
      id: 'project-one',
      category: l('category'),
      featured: true,
      title: 'Project One',
      start: '2024-01',
      end: '2024-03',
      summary: l('summary'),
      stack: ['Tool A'],
      links: [{ label: l('repo'), url: 'https://repo.example/one' }],
    },
    {
      id: 'project-two',
      category: l('category'),
      title: 'Project Two',
      start: '2024-05',
      end: '2024-05',
      summary: l('summary'),
      caseStudy: {
        problem: l('problem'),
        approach: l('approach'),
        result: l('result'),
      },
      stack: [],
      links: [],
    },
  ],
  education: [
    {
      school: l('school'),
      degree: l('degree'),
      location: l('location'),
      start: '2015-09',
      end: '2019-06',
      url: 'https://school.example',
    },
  ],
  certificates: [],
  badges: [],
  contact: {
    email: 'person@example.com',
    location: l('location'),
    links: [{ label: 'Network', url: 'https://network.example/person' }],
  },
})

const validIntent = () => ({
  id: 'show-projects',
  artifact: 'projects',
  chipLabel: l('chip'),
  chipOrder: 0,
  slash: '/projects',
  keywords: { en: ['projects'], tr: ['projeler'], fr: ['projets'] },
  steps: [{ tool: 'search_knowledge', arg: 'projects' }],
  reply: l('reply with **bold**'),
  citations: [{ artifact: 'projects', anchor: 'project-one' }],
})

const validChat = () => ({
  avatar: '/assistant-avatar.png',
  intro: l('intro'),
  fallback: l('fallback'),
  help: { reply: l('help'), steps: [{ tool: 'list_commands', arg: '/' }] },
  intents: [
    validIntent(),
    {
      ...validIntent(),
      id: 'show-summary',
      artifact: 'summary',
      chipOrder: 1,
      slash: '/summary',
    },
  ],
})

const without = <T extends object>(value: T, ...keys: (keyof T)[]) => {
  const copy = { ...value }
  keys.forEach((key) => Reflect.deleteProperty(copy, key))
  return copy
}

const expectValid = (result: { success: boolean }) =>
  expect(result.success).toBe(true)

type ParseResult = {
  success: boolean
  error?: { issues: { path: PropertyKey[] }[] }
}

const expectInvalid = (result: ParseResult, path?: PropertyKey[]) => {
  expect(result.success).toBe(false)
  if (path) {
    const paths = result.error?.issues.map((issue) => issue.path)
    expect(paths).toContainEqual(path)
  }
}

const sampleCertificate = () => ({
  id: 'cert',
  name: 'Certificate',
  issuer: 'Issuer',
  date: '2024-02',
  verifyUrl: 'https://issuer.example/verify/1',
  purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
  skills: ['Python'],
  image: '/credentials/cert.webp',
})

describe('localizedSchema', () => {
  test('requires exactly the configured locales', () => {
    expect(Object.keys(localizedSchema.shape).sort()).toEqual(
      [...LOCALES].sort(),
    )
  })

  test('rejects a missing or empty language', () => {
    expectInvalid(localizedSchema.safeParse({ en: 'a', fr: 'c' }))
    expectInvalid(localizedSchema.safeParse({ en: 'a', tr: 'b', fr: '  ' }))
  })
})

describe('portfolioSchema', () => {
  test('accepts a minimal valid portfolio', () => {
    expectValid(portfolioSchema.safeParse(validPortfolio()))
  })

  test('accepts a CV per language', () => {
    const data = validPortfolio()
    const cv = { en: '/cv-en.pdf', tr: '/cv-tr.pdf', fr: '/cv-fr.pdf' }
    expectValid(
      portfolioSchema.safeParse({ ...data, profile: { ...data.profile, cv } }),
    )
  })

  test('rejects a missing translation in nested content', () => {
    const data = validPortfolio()
    data.projects[0].summary = without(data.projects[0].summary, 'tr')
    expectInvalid(portfolioSchema.safeParse(data), [
      'projects',
      0,
      'summary',
      'tr',
    ])
  })

  test('rejects a profile without a role', () => {
    const data = validPortfolio()
    const profile: Partial<typeof data.profile> = { ...data.profile }
    delete profile.role
    expectInvalid(portfolioSchema.safeParse({ ...data, profile }), [
      'profile',
      'role',
    ])
  })

  test('rejects unknown keys', () => {
    const data = validPortfolio()
    expectInvalid(portfolioSchema.safeParse({ ...data, _meta: {} }))
    expectInvalid(
      portfolioSchema.safeParse({
        ...data,
        profile: { ...data.profile, oldHeadline: 'x' },
      }),
    )
  })

  test.each(['2024-13', '2024-1', '24-01', '2024-00'])(
    'rejects the month %s',
    (month) => {
      const data = validPortfolio()
      data.projects[0].start = month
      expectInvalid(portfolioSchema.safeParse(data))
    },
  )

  test('rejects an end before its start', () => {
    const data = validPortfolio()
    data.education[0].end = '2014-01'
    expectInvalid(portfolioSchema.safeParse(data), ['education', 0, 'end'])
  })

  test('accepts a current role with a null end', () => {
    const data = validPortfolio()
    data.experience[0].end = null
    expectValid(portfolioSchema.safeParse(data))
  })

  test('accepts an ongoing project with a null end', () => {
    const data = validPortfolio()
    const [first, second] = data.projects
    expectValid(
      portfolioSchema.safeParse({
        ...data,
        projects: [{ ...first, end: null }, second],
      }),
    )
  })

  test('rejects a role without an id', () => {
    const data = validPortfolio()
    const role: Partial<(typeof data.experience)[number]> = {
      ...data.experience[0],
    }
    delete role.id
    expectInvalid(portfolioSchema.safeParse({ ...data, experience: [role] }), [
      'experience',
      0,
      'id',
    ])
  })

  test('rejects a role id that is not kebab-case', () => {
    const data = validPortfolio()
    data.experience[0].id = 'Company One'
    expectInvalid(portfolioSchema.safeParse(data), ['experience', 0, 'id'])
  })

  test('rejects a duplicate role id', () => {
    const data = validPortfolio()
    data.experience.push({ ...data.experience[0] })
    expectInvalid(portfolioSchema.safeParse(data), ['experience', 1])
  })

  test('rejects a duplicate project id', () => {
    const data = validPortfolio()
    data.projects[1].id = 'project-one'
    expectInvalid(portfolioSchema.safeParse(data), ['projects', 1])
  })

  test('accepts a project marked as AI', () => {
    const data = validPortfolio()
    expectValid(
      portfolioSchema.safeParse({
        ...data,
        projects: [{ ...data.projects[0], ai: true }, data.projects[1]],
      }),
    )
  })

  test('rejects a non-boolean AI flag', () => {
    const data = validPortfolio()
    expectInvalid(
      portfolioSchema.safeParse({
        ...data,
        projects: [{ ...data.projects[0], ai: 'yes' }, data.projects[1]],
      }),
      ['projects', 0, 'ai'],
    )
  })

  test.each(['Project-One', 'project_one', 'project--one', '-project'])(
    'rejects the project id %s',
    (id) => {
      const data = validPortfolio()
      data.projects[0].id = id
      expectInvalid(portfolioSchema.safeParse(data))
    },
  )

  test('rejects two primary skill groups', () => {
    const data = validPortfolio()
    data.skills[1] = { ...data.skills[1], primary: true }
    expectInvalid(portfolioSchema.safeParse(data), ['skills'])
  })

  test('rejects a skill group with no items', () => {
    const data = validPortfolio()
    data.skills[1].items = []
    expectInvalid(portfolioSchema.safeParse(data), ['skills', 1, 'items'])
  })

  test('rejects an empty required section', () => {
    expectInvalid(
      portfolioSchema.safeParse({ ...validPortfolio(), projects: [] }),
    )
  })

  test('accepts empty certificates', () => {
    const data = validPortfolio()
    expect(data.certificates).toEqual([])
    expectValid(portfolioSchema.safeParse(data))
  })

  test('accepts filled certificates', () => {
    const data = validPortfolio()
    expectValid(
      portfolioSchema.safeParse({
        ...data,
        certificates: [sampleCertificate()],
      }),
    )
  })

  test('accepts a badge with and without a level', () => {
    const plain = { ...sampleCertificate(), id: 'badge' }
    const badge = { ...plain, level: 'Associate' }
    expectValid(
      portfolioSchema.safeParse({ ...validPortfolio(), badges: [badge] }),
    )
    expectValid(
      portfolioSchema.safeParse({ ...validPortfolio(), badges: [plain] }),
    )
  })

  test('accepts a credential with no PDF and no verify link', () => {
    const certificate: Record<string, unknown> = sampleCertificate()
    delete certificate.verifyUrl
    expectValid(
      portfolioSchema.safeParse({
        ...validPortfolio(),
        certificates: [certificate],
      }),
    )
  })

  test('accepts a PDF under /credentials/', () => {
    const certificate = { ...sampleCertificate(), pdf: '/credentials/cert.pdf' }
    expectValid(
      portfolioSchema.safeParse({
        ...validPortfolio(),
        certificates: [certificate],
      }),
    )
  })

  test.each([
    ['image', '/cert.webp'],
    ['image', '/credentials/cert.png'],
    ['pdf', '/credentials/cert.webp'],
    ['pdf', '/docs/cert.pdf'],
  ])('rejects the %s path %s', (field, path) => {
    const certificate = { ...sampleCertificate(), [field]: path }
    const result = portfolioSchema.safeParse({
      ...validPortfolio(),
      certificates: [certificate],
    })
    expectInvalid(result, ['certificates', 0, field])
  })

  test('rejects a purpose missing a language', () => {
    const certificate = {
      ...sampleCertificate(),
      purpose: { en: 'Why en', tr: 'Why tr' },
    }
    const result = portfolioSchema.safeParse({
      ...validPortfolio(),
      certificates: [certificate],
    })
    expectInvalid(result, ['certificates', 0, 'purpose', 'fr'])
  })

  test('rejects a credential with no skills', () => {
    const certificate = { ...sampleCertificate(), skills: [] }
    const result = portfolioSchema.safeParse({
      ...validPortfolio(),
      certificates: [certificate],
    })
    expectInvalid(result, ['certificates', 0, 'skills'])
  })

  test('rejects an id a certificate and a badge share', () => {
    const result = portfolioSchema.safeParse({
      ...validPortfolio(),
      certificates: [sampleCertificate()],
      badges: [sampleCertificate()],
    })
    expectInvalid(result, ['badges', 0, 'id'])
  })

  test('rejects an id two certificates share', () => {
    const result = portfolioSchema.safeParse({
      ...validPortfolio(),
      certificates: [sampleCertificate(), sampleCertificate()],
    })
    expectInvalid(result, ['certificates', 1, 'id'])
  })

  test.each(['certificates', 'badges', 'education', 'languages'])(
    'rejects the section anchor %s as an id',
    (id) => {
      const result = portfolioSchema.safeParse({
        ...validPortfolio(),
        badges: [{ ...sampleCertificate(), id }],
      })
      expectInvalid(result, ['badges', 0, 'id'])
    },
  )

  test('rejects a certificate with empty placeholder fields', () => {
    const certificate = {
      id: 'cert',
      name: 'Certificate',
      issuer: '',
      date: '',
      verifyUrl: '',
      purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
      skills: ['Python'],
      image: '/credentials/cert.webp',
    }
    const result = portfolioSchema.safeParse({
      ...validPortfolio(),
      certificates: [certificate],
    })
    expectInvalid(result, ['certificates', 0, 'issuer'])
    expectInvalid(result, ['certificates', 0, 'date'])
    expectInvalid(result, ['certificates', 0, 'verifyUrl'])
  })

  test.each(['company.example', 'ftp://company.example', ''])(
    'rejects the url %s',
    (url) => {
      const data = validPortfolio()
      data.experience[0].url = url
      expectInvalid(portfolioSchema.safeParse(data))
    },
  )

  test.each(['photo.jpeg', '//cdn.example/photo.jpeg', 'https://x.example/p'])(
    'rejects the public path %s',
    (photo) => {
      const data = validPortfolio()
      data.profile.photo = photo
      expectInvalid(portfolioSchema.safeParse(data))
    },
  )

  test('rejects an invalid email', () => {
    const data = validPortfolio()
    data.contact.email = 'not-an-email'
    expectInvalid(portfolioSchema.safeParse(data))
  })
})

describe('chatSchema', () => {
  test('accepts a minimal valid chat file', () => {
    expectValid(chatSchema.safeParse(validChat()))
  })

  const withIntent = (changes: Record<string, unknown>) => {
    const chat = validChat()
    return { ...chat, intents: [{ ...validIntent(), ...changes }] }
  }

  test.each([
    { artifact: 'projects', derive: 'featured' },
    { artifact: 'projects', derive: 'ai' },
    { artifact: 'experience', derive: 'latest-role' },
  ])('accepts the derived citation $derive', (citation) => {
    expectValid(chatSchema.safeParse(withIntent({ citations: [citation] })))
  })

  test.each([
    { artifact: 'experience', derive: 'featured' },
    { artifact: 'projects', derive: 'latest-role' },
    { artifact: 'projects', derive: 'newest' },
    { artifact: 'projects', derive: 'ai', anchor: 'project-one' },
  ])('rejects the citation %o', (citation) => {
    expectInvalid(chatSchema.safeParse(withIntent({ citations: [citation] })))
  })

  test('accepts a condition and a variant', () => {
    const intent = {
      when: 'ai-projects',
      variants: [
        {
          when: 'certificates',
          chipLabel: l('variant chip'),
          reply: l('variant reply'),
          citations: [{ artifact: 'projects', derive: 'featured' }],
        },
      ],
    }
    expectValid(chatSchema.safeParse(withIntent(intent)))
  })

  test('rejects an unknown condition', () => {
    expectInvalid(chatSchema.safeParse(withIntent({ when: 'badges' })), [
      'intents',
      0,
      'when',
    ])
    const variants = [{ when: 'badges', reply: l('reply') }]
    expectInvalid(chatSchema.safeParse(withIntent({ variants })))
  })

  test('accepts companies as a keyword source, nothing else', () => {
    expectValid(chatSchema.safeParse(withIntent({ keywordsFrom: 'companies' })))
    expectInvalid(
      chatSchema.safeParse(withIntent({ keywordsFrom: 'projects' })),
      ['intents', 0, 'keywordsFrom'],
    )
  })

  test('rejects a chat file without a help answer', () => {
    expectInvalid(chatSchema.safeParse(without(validChat(), 'help')), ['help'])
  })

  test('rejects a help answer missing a language or a step', () => {
    const chat = validChat()
    expectInvalid(
      chatSchema.safeParse({
        ...chat,
        help: { ...chat.help, reply: without(l('help'), 'tr') },
      }),
      ['help', 'reply', 'tr'],
    )
    expectInvalid(
      chatSchema.safeParse({ ...chat, help: { ...chat.help, steps: [] } }),
      ['help', 'steps'],
    )
  })

  test('rejects a chat file without an assistant avatar', () => {
    const data: Record<string, unknown> = validChat()
    delete data.avatar
    expectInvalid(chatSchema.safeParse(data))
  })

  test.each([
    'assistant-avatar.png',
    '//cdn.example/a.png',
    'https://x.example/a',
  ])('rejects the avatar path %s', (avatar) => {
    expectInvalid(chatSchema.safeParse({ ...validChat(), avatar }))
  })

  test('rejects an unknown artifact', () => {
    const data = validChat()
    data.intents[0].artifact = 'gallery'
    expectInvalid(chatSchema.safeParse(data))
  })

  test('rejects an unknown citation artifact', () => {
    const data = validChat()
    data.intents[0].citations[0].artifact = 'gallery'
    expectInvalid(chatSchema.safeParse(data))
  })

  test('rejects an intent with missing or empty fr keywords', () => {
    const data = validChat()
    data.intents[0].keywords = { ...data.intents[0].keywords, fr: [] }
    expectInvalid(chatSchema.safeParse(data))

    const keywords = without(validIntent().keywords, 'fr')
    expectInvalid(
      chatSchema.safeParse({
        ...validChat(),
        intents: [{ ...validIntent(), keywords }],
      }),
    )
  })

  test.each(['projects', '/Projects', '/my-projects', '/'])(
    'rejects the slash command %s',
    (slash) => {
      const data = validChat()
      data.intents[0].slash = slash
      expectInvalid(chatSchema.safeParse(data))
    },
  )

  test('rejects a duplicate intent id', () => {
    const data = validChat()
    data.intents[1].id = data.intents[0].id
    expectInvalid(chatSchema.safeParse(data), ['intents', 1])
  })

  test('rejects a duplicate slash command', () => {
    const data = validChat()
    data.intents[1].slash = data.intents[0].slash
    expectInvalid(chatSchema.safeParse(data), ['intents', 1])
  })

  test('rejects a variant slash command another intent uses', () => {
    const data = validChat()
    const taken = { when: 'certificates', slash: data.intents[0].slash }
    Reflect.set(data.intents[1], 'variants', [taken])
    expectInvalid(chatSchema.safeParse(data), ['intents', 1])
  })

  test('accepts the same slash command on an intent and its variant', () => {
    const data = validChat()
    const own = { when: 'certificates', slash: data.intents[1].slash }
    Reflect.set(data.intents[1], 'variants', [own])
    expectValid(chatSchema.safeParse(data))
  })

  test('rejects a duplicate chip order', () => {
    const data = validChat()
    data.intents[1].chipOrder = data.intents[0].chipOrder
    expectInvalid(chatSchema.safeParse(data), ['intents', 1])
  })

  test.each([-1, 1.5])('rejects the chip order %s', (chipOrder) => {
    const data = validChat()
    data.intents[0].chipOrder = chipOrder
    expectInvalid(chatSchema.safeParse(data), ['intents', 0, 'chipOrder'])
  })

  test.each(['Project One', 'project_one'])(
    'rejects the citation anchor %s',
    (anchor) => {
      const data = validChat()
      data.intents[0].citations[0].anchor = anchor
      expectInvalid(chatSchema.safeParse(data), [
        'intents',
        0,
        'citations',
        0,
        'anchor',
      ])
    },
  )

  test('rejects chipOrder without chipLabel', () => {
    const intent = without(validIntent(), 'chipLabel')
    expectInvalid(chatSchema.safeParse({ ...validChat(), intents: [intent] }), [
      'intents',
      0,
      'chipOrder',
    ])
  })

  test('accepts an intent without chip or slash command', () => {
    const intent = without(validIntent(), 'chipLabel', 'chipOrder', 'slash')
    expectValid(chatSchema.safeParse({ ...validChat(), intents: [intent] }))
  })

  test('rejects an intent without steps', () => {
    expectInvalid(
      chatSchema.safeParse({
        ...validChat(),
        intents: [{ ...validIntent(), steps: [] }],
      }),
    )
  })

  test('rejects an empty intent list', () => {
    expectInvalid(chatSchema.safeParse({ ...validChat(), intents: [] }))
  })

  describe('follow-ups', () => {
    const ask = (intent: string) => ({ intent, question: l(`ask ${intent}`) })

    const withFollowUps = (followUps: unknown[]) => {
      const chat = validChat()
      return {
        ...chat,
        intents: [{ ...chat.intents[0], followUps }, chat.intents[1]],
      }
    }

    const issueMessages = (data: unknown) => {
      const result = chatSchema.safeParse(data)
      return result.success ? [] : result.error.issues.map((i) => i.message)
    }

    test('accepts follow-ups that ask other intents', () => {
      expectValid(chatSchema.safeParse(withFollowUps([ask('show-summary')])))
    })

    test(`rejects more than ${MAX_FOLLOW_UPS} follow-ups`, () => {
      const chat = validChat()
      const intents = ['a', 'b', 'c', 'd'].map((id) => ({
        ...without(validIntent(), 'chipLabel', 'chipOrder', 'slash'),
        id,
      }))
      const data = {
        ...chat,
        intents: [
          { ...chat.intents[0], followUps: intents.map(({ id }) => ask(id)) },
          ...intents,
        ],
      }
      expectInvalid(chatSchema.safeParse(data), ['intents', 0, 'followUps'])
    })

    test('rejects a question missing a language', () => {
      const followUp = {
        intent: 'show-summary',
        question: without(l('q'), 'fr'),
      }
      expectInvalid(chatSchema.safeParse(withFollowUps([followUp])), [
        'intents',
        0,
        'followUps',
        0,
        'question',
        'fr',
      ])
    })

    test.each([
      [
        'an unknown intent',
        [ask('nowhere')],
        /asks the unknown intent "nowhere"/,
      ],
      ['its own intent', [ask('show-projects')], /asks its own intent/],
      [
        'the same intent twice',
        [ask('show-summary'), ask('show-summary')],
        /asks "show-summary" twice/,
      ],
    ])('rejects a follow-up that asks %s', (_, followUps, message) => {
      const data = withFollowUps(followUps)
      expectInvalid(chatSchema.safeParse(data))
      expect(issueMessages(data).join('\n')).toMatch(
        new RegExp(`show-projects: a follow-up ${message.source}`),
      )
    })
  })
})
