import { describe, expect, test } from 'vitest'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import type { Locale } from '@/i18n/locales'
import {
  MIN_PREFIX_LENGTH,
  matchInput,
  type MatchableIntent,
} from '@/lib/chat/matcher'
import { normalizeText } from '@/lib/chat/normalize'
import { getChat, getPortfolio, resolveChat } from '@/lib/content/load'
import { chatSchema, portfolioSchema } from '@/lib/content/schemas'

type Fixture = MatchableIntent & { id: string }

const intent = (
  id: string,
  local: string[],
  en: string[] = local,
  slash?: string,
): Fixture => ({ id, slash, keywords: { local, en } })

const idOf = (
  input: string,
  intents: readonly Fixture[],
  locale: Locale = 'en',
) => {
  const result = matchInput(input, intents, locale)
  return result.kind === 'intent' ? result.intent.id : result.kind
}

describe('matchInput with fixtures', () => {
  test('the first intent in file order wins a shared keyword', () => {
    const intents = [intent('first', ['stack']), intent('second', ['stack'])]
    expect(idOf('your stack?', intents)).toBe('first')
  })

  test('local keywords beat an earlier English match', () => {
    const intents = [
      intent('english-only', ['zzz'], ['projet']),
      intent('local', ['projet'], ['project']),
    ]
    expect(idOf('vos projets', intents, 'fr')).toBe('local')
  })

  test('reaches the right intent in each locale', () => {
    const projects = intent('projects', ['proje'], ['project'])
    const contact = intent('contact', ['iletişim'], ['contact'])
    expect(idOf('Projelerini göster', [projects, contact], 'tr')).toBe(
      'projects',
    )
    expect(idOf('İletişim bilgilerin?', [projects, contact], 'tr')).toBe(
      'contact',
    )
    expect(idOf('show me a project', [projects, contact], 'en')).toBe(
      'projects',
    )
    const fr = [intent('experience', ['expérience'], ['experience'])]
    expect(idOf('Votre expérience ?', fr, 'fr')).toBe('experience')
  })

  test.each<Locale>(['tr', 'fr'])(
    'falls back to English keywords in %s',
    (locale) => {
      const intents = [intent('skills', ['yetenek'], ['stack'])]
      expect(idOf('What is your stack?', intents, locale)).toBe('skills')
    },
  )

  test('folds Turkish case and dots under tr', () => {
    const intents = [intent('contact', ['iletişim'], ['contact'])]
    ;['İLETİŞİM', 'iletisim', 'İletişim', 'ILETISIM'].forEach((typed) =>
      expect(idOf(typed, intents, 'tr')).toBe('contact'),
    )
    const ai = [intent('ai', ['yapay zeka'], ['ai'])]
    expect(idOf('AI projelerin', ai, 'tr')).toBe('ai')
  })

  test('folds French accents both ways', () => {
    const intents = [intent('experience', ['expérience'])]
    expect(idOf('experience', intents, 'fr')).toBe('experience')
    expect(idOf('EXPÉRIENCES', intents, 'fr')).toBe('experience')
  })

  test('matches long keywords at the start of a word', () => {
    const intents = [intent('projects', ['proje', 'projet'])]
    expect(idOf('projelerin neler', intents, 'tr')).toBe('projects')
    expect(idOf('tes projets', intents, 'fr')).toBe('projects')
    expect(idOf('alt-projeler', intents, 'tr')).toBe('projects')
    expect(idOf('superprojet', intents, 'fr')).toBe('fallback')
  })

  test('matches short keywords only as whole words', () => {
    const intents = [intent('ai', ['ai', 'cv', 'ml'])]
    expect(idOf('AI work', intents)).toBe('ai')
    expect(idOf('your CV please', intents)).toBe('ai')
    expect(idOf('what is your aim', intents)).toBe('fallback')
    expect(idOf('send cvs', intents)).toBe('fallback')
    expect(idOf('html skills', intents)).toBe('fallback')
    expect(idOf('my email', intents)).toBe('fallback')
  })

  test('matches multi-word keywords as a phrase', () => {
    const intents = [intent('contact', ['get in touch', 'her şey'])]
    expect(idOf('How do I get in touch?', intents)).toBe('contact')
    expect(idOf('get your touch', intents)).toBe('fallback')
    expect(idOf('Her şeyi göster', intents, 'tr')).toBe('contact')
  })

  test('switches from whole word to word start at MIN_PREFIX_LENGTH', () => {
    expect(MIN_PREFIX_LENGTH).toBe(4)
    const intents = [intent('stack', ['sql', 'node'])]
    expect(idOf('sql please', intents)).toBe('stack')
    expect(idOf('mysql and sqlite', intents)).toBe('fallback')
    expect(idOf('nodejs', intents)).toBe('stack')
    expect(idOf('a raspberry pi node', intents)).toBe('stack')
  })

  test('never matches a keyword that normalizes to nothing', () => {
    const intents = [intent('broken', ['?!', ' – '])]
    expect(idOf('anything at all ?!', intents)).toBe('fallback')
  })

  test('ignores punctuation and extra spaces', () => {
    const intents = [intent('contact', ['e-mail', 'get in touch'])]
    expect(idOf('Your   E-MAIL?!', intents)).toBe('contact')
    expect(idOf('get-in-touch', intents)).toBe('contact')
  })

  describe('slash commands', () => {
    const intents = [
      intent('projects', ['proje'], ['project'], '/projects'),
      intent('contact', ['mail'], ['mail'], '/contact'),
    ]

    test('match an intent exactly, in any case, ignoring extra words', () => {
      expect(idOf('/projects', intents)).toBe('projects')
      expect(idOf('/PROJECTS', intents, 'tr')).toBe('projects')
      expect(idOf('  /projects please', intents)).toBe('projects')
    })

    test('/cv is its own result', () => {
      expect(idOf('/cv', intents)).toBe('cv')
      expect(idOf('/CV now', intents, 'fr')).toBe('cv')
    })

    test('/help is its own result, ignoring extra words', () => {
      expect(idOf('/help', intents)).toBe('help')
      expect(idOf('/HELP me', intents, 'tr')).toBe('help')
    })

    test.each(['system', 'light', 'dark'] as const)(
      '/theme %s carries the theme',
      (theme) => {
        expect(matchInput(`/theme ${theme}`, intents, 'en')).toEqual({
          kind: 'theme',
          theme,
        })
      },
    )

    test.each(['en', 'tr', 'fr'] as const)(
      '/lang %s carries the locale',
      (locale) => {
        expect(matchInput(`/lang ${locale}`, intents, 'fr')).toEqual({
          kind: 'lang',
          locale,
        })
      },
    )

    test('reads theme and language arguments in any case', () => {
      expect(matchInput('/Theme DARK', intents, 'en')).toEqual({
        kind: 'theme',
        theme: 'dark',
      })
      expect(matchInput(' /LANG Tr ', intents, 'en')).toEqual({
        kind: 'lang',
        locale: 'tr',
      })
    })

    test('a missing or unknown argument falls back', () => {
      expect(idOf('/theme', intents)).toBe('fallback')
      expect(idOf('/theme blue', intents)).toBe('fallback')
      expect(idOf('/lang', intents)).toBe('fallback')
      expect(idOf('/lang de', intents)).toBe('fallback')
    })

    test('an unknown command falls back instead of searching keywords', () => {
      expect(idOf('/unknown', intents)).toBe('fallback')
      expect(idOf('/project', intents)).toBe('fallback')
      expect(idOf('/mail', intents)).toBe('fallback')
      expect(idOf('/', intents)).toBe('fallback')
    })

    test('/certs runs only once a certificate exists', () => {
      const portfolio = portfolioSchema.parse(portfolioData)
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
      const idFor = (certificates: (typeof certificate)[]) =>
        idOf(
          '/certs',
          resolveChat(
            chatSchema.parse(chatData),
            { ...portfolio, certificates },
            'en',
          ).intents,
        )
      expect(idFor([])).toBe('fallback')
      expect(idFor([certificate])).toBe('credentials')
    })
  })

  test('falls back for unmatched and blank input', () => {
    const intents = [intent('projects', ['proje'], ['project'])]
    expect(idOf("what's the weather", intents)).toBe('fallback')
    expect(idOf('', intents)).toBe('fallback')
    expect(idOf('   ', intents, 'tr')).toBe('fallback')
  })
})

const QUESTIONS: Record<Locale, Record<string, string>> = {
  en: {
    projects: 'Show me your projects',
    experience: 'Where have you worked?',
    skills: "What's your tech stack?",
    credentials: 'Where did you study?',
    contact: 'How can I contact you?',
    summary: 'Tell me about yourself',
    everything: 'Show me everything',
  },
  tr: {
    projects: 'Projelerini göster',
    experience: 'Nerelerde çalıştın?',
    skills: 'Hangi teknolojileri kullanıyorsun?',
    credentials: 'Hangi üniversitede okudun?',
    contact: 'Sana nasıl ulaşabilirim?',
    summary: 'Kendini tanıt',
    everything: 'Her şeyi göster',
  },
  fr: {
    projects: 'Montrez-moi vos projets',
    experience: 'Où avez-vous travaillé ?',
    skills: 'Quelles technologies utilisez-vous ?',
    credentials: 'Quelle est votre formation ?',
    contact: 'Comment vous contacter ?',
    summary: 'Présentez-vous',
    everything: 'Montrez-moi tout',
  },
}

const OFF_TOPIC: Record<Locale, string> = {
  en: "What's the weather like?",
  tr: 'Hava nasıl?',
  fr: 'Quel temps fait-il ?',
}

describe.each<Locale>(['en', 'tr', 'fr'])(
  'matchInput on chat.json in %s',
  (locale) => {
    const { intents } = getChat(locale)

    test.each(Object.entries(QUESTIONS[locale]))(
      'reaches %s',
      (id, question) => {
        const result = matchInput(question, intents, locale)
        expect(result.kind === 'intent' && result.intent.id).toBe(id)
      },
    )

    test('falls back for an off-topic question', () => {
      expect(matchInput(OFF_TOPIC[locale], intents, locale)).toEqual({
        kind: 'fallback',
      })
    })

    test('lets every keyword, typed alone, reach its own intent', () => {
      intents.forEach((item) => {
        item.keywords.local.forEach((keyword) => {
          const result = matchInput(keyword, intents, locale)
          const reached = result.kind === 'intent' && result.intent.id
          expect(
            reached,
            `"${keyword}" (${normalizeText(keyword, locale)})`,
          ).toBe(item.id)
        })
      })
    })

    test('reaches every slash command and /cv', () => {
      intents.forEach((item) => {
        if (!item.slash) return
        const result = matchInput(item.slash, intents, locale)
        expect(result.kind === 'intent' && result.intent.id).toBe(item.id)
      })
      expect(matchInput('/cv', intents, locale)).toEqual({ kind: 'cv' })
    })
  },
)

// Company names come from portfolio.json, so none is typed in chat.json
const COMPANY_QUESTIONS: Record<Locale, (company: string) => string> = {
  en: (company) => `What did you do at ${company}?`,
  tr: (company) => `${company}'te neler yaptın?`,
  fr: (company) => `Qu'avez-vous fait chez ${company} ?`,
}

describe.each<Locale>(['en', 'tr', 'fr'])(
  'company questions in %s',
  (locale) => {
    const ask = COMPANY_QUESTIONS[locale]

    test.each(getPortfolio('en').experience.map(({ company }) => company))(
      'sends a question about %s to experience',
      (company) => {
        const result = matchInput(ask(company), getChat(locale).intents, locale)
        expect(result.kind === 'intent' && result.intent.id).toBe('experience')
      },
    )

    test('matches a company added to the content later', () => {
      const portfolio = portfolioSchema.parse(portfolioData)
      const [latest] = portfolio.experience
      const content = {
        ...portfolio,
        experience: [
          { ...latest, id: 'northwind', company: 'Northwind Labs' },
          ...portfolio.experience,
        ],
      }
      const { intents } = resolveChat(
        chatSchema.parse(chatData),
        content,
        locale,
      )
      const result = matchInput(ask('Northwind Labs'), intents, locale)
      expect(result.kind === 'intent' && result.intent.id).toBe('experience')
      expect(
        matchInput(ask('Northwind Labs'), getChat(locale).intents, locale),
      ).toEqual({ kind: 'fallback' })
    })
  },
)
