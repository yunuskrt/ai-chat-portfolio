import { describe, expect, test } from 'vitest'
import {
  askForFallback,
  askForHelp,
  askForIntent,
  planFallback,
  planSubmit,
} from '@/lib/chat/ask'
import { countWords } from '@/lib/chat/timing'
import { getChat } from '@/lib/content/load'

const EN = getChat('en')

const intentOf = (id: string, chat = EN) => {
  const found = chat.intents.find((intent) => intent.id === id)
  if (!found) throw new Error(`no intent ${id}`)
  return found
}

const askedId = (input: string, locale: 'en' | 'tr' | 'fr' = 'en') => {
  const plan = planSubmit(input, getChat(locale), locale)
  if (plan.kind !== 'ask') return plan.kind
  const { source } = plan.request
  return source.kind === 'intent' ? source.intentId : source.kind
}

const fallbackId = (input: string, locale: 'en' | 'tr' | 'fr' = 'en') => {
  const { source } = planFallback(input, getChat(locale), locale)
  return source.kind === 'intent' ? source.intentId : source.kind
}

describe('planSubmit', () => {
  test('blank input plans nothing', () => {
    expect(planSubmit('', EN, 'en')).toEqual({ kind: 'none' })
    expect(planSubmit('   ', EN, 'en')).toEqual({ kind: 'none' })
  })

  test('/cv downloads instead of asking', () => {
    const cv = { kind: 'command', command: { kind: 'cv', command: '/cv' } }
    expect(planSubmit('/cv', EN, 'en')).toEqual(cv)
    expect(planSubmit(' /CV ', EN, 'en')).toEqual(cv)
  })

  test('/theme runs its command instead of asking', () => {
    expect(planSubmit('/theme Dark', EN, 'en')).toEqual({
      kind: 'command',
      command: { kind: 'theme', command: '/theme dark', theme: 'dark' },
    })
  })

  test('/lang runs its command, even for the current language', () => {
    expect(planSubmit('/lang tr', EN, 'en')).toEqual({
      kind: 'command',
      command: { kind: 'lang', command: '/lang tr', locale: 'tr' },
    })
    expect(planSubmit('/lang en', EN, 'en')).toEqual({
      kind: 'command',
      command: { kind: 'lang', command: '/lang en', locale: 'en' },
    })
  })

  test('/help asks the help answer with its steps and words', () => {
    expect(planSubmit('/help', EN, 'en')).toEqual({
      kind: 'ask',
      request: askForHelp('/help', EN.help),
    })
  })

  test('a bad theme or language argument asks the fallback', () => {
    expect(askedId('/theme blue')).toBe('fallback')
    expect(askedId('/lang de')).toBe('fallback')
  })

  test('a slash command asks its intent with its steps and words', () => {
    const projects = intentOf('projects')
    expect(planSubmit('/projects', EN, 'en')).toEqual({
      kind: 'ask',
      request: {
        text: '/projects',
        source: { kind: 'intent', intentId: 'projects', artifact: 'projects' },
        stepCount: projects.steps.length,
        wordCount: countWords(projects.reply),
      },
    })
  })

  test('typed text goes to the model, trimmed, in every language', () => {
    expect(planSubmit('  What have you built?  ', EN, 'en')).toEqual({
      kind: 'model',
      text: 'What have you built?',
    })
    expect(planSubmit('Projelerini göster', getChat('tr'), 'tr')).toEqual({
      kind: 'model',
      text: 'Projelerini göster',
    })
    expect(askedId('Galatasaray or Fenerbahçe?')).toBe('model')
  })

  test('a slash command ignores case and anything after it', () => {
    expect(askedId('/PROJECTS')).toBe('projects')
    expect(askedId('/projects please')).toBe('projects')
    expect(askedId('/contact', 'fr')).toBe('contact')
  })

  test('an unknown command gets the fallback', () => {
    expect(askedId('/xyz')).toBe('fallback')
  })

  test('the request keeps the trimmed text', () => {
    const plan = planSubmit('  /contact  ', EN, 'en')
    expect(plan.kind === 'ask' && plan.request.text).toBe('/contact')
  })
})

describe('planFallback', () => {
  test('keywords match in each language', () => {
    expect(fallbackId('What have you built?')).toBe('projects')
    expect(fallbackId('Projelerini göster', 'tr')).toBe('projects')
    expect(fallbackId('Quelle est votre expérience ?', 'fr')).toBe('experience')
  })

  test('English keywords are the fallback in Turkish and French', () => {
    expect(fallbackId('senin stack nedir', 'tr')).toBe('skills')
    expect(fallbackId('Quel est votre stack ?', 'fr')).toBe('skills')
  })

  test('Turkish dotted and dotless capitals fold before matching', () => {
    expect(fallbackId('İLETİŞİM BİLGİLERİN', 'tr')).toBe('contact')
    expect(fallbackId('PROJELERİNİ GÖSTER', 'tr')).toBe('projects')
  })

  test('a matched question gets its intent with steps and words', () => {
    expect(planFallback('Show me your projects', EN, 'en')).toEqual(
      askForIntent('Show me your projects', intentOf('projects')),
    )
  })

  test('unmatched text gets the fallback answer', () => {
    expect(planFallback('Galatasaray or Fenerbahçe?', EN, 'en')).toEqual({
      text: 'Galatasaray or Fenerbahçe?',
      source: { kind: 'fallback' },
      stepCount: 0,
      wordCount: countWords(EN.fallback),
    })
  })
})

describe('askForIntent and askForFallback', () => {
  test('keep the given text', () => {
    const contact = intentOf('contact')
    expect(askForIntent('Contact', contact)).toMatchObject({
      text: 'Contact',
      source: { kind: 'intent', intentId: 'contact', artifact: 'contact' },
    })
    expect(askForFallback('hi', EN.fallback).text).toBe('hi')
  })
})

describe('askForHelp', () => {
  test('counts the help steps and reply words', () => {
    const help = {
      reply: 'Every **command** here.',
      steps: [{ tool: 'a', arg: 'b' }],
    }
    expect(askForHelp('/help', help)).toEqual({
      text: '/help',
      source: { kind: 'help' },
      stepCount: 1,
      wordCount: countWords(help.reply),
    })
  })
})

describe.each(['en', 'tr', 'fr'] as const)(
  'built-in commands in %s',
  (locale) => {
    const chat = getChat(locale)

    test('/help asks the real help answer', () => {
      expect(planSubmit('/help', chat, locale)).toEqual({
        kind: 'ask',
        request: askForHelp('/help', chat.help),
      })
      expect(chat.help.steps.length).toBeGreaterThan(0)
    })

    test('/theme and /lang are the same in every language', () => {
      expect(planSubmit('/theme light', chat, locale)).toEqual({
        kind: 'command',
        command: { kind: 'theme', command: '/theme light', theme: 'light' },
      })
      expect(planSubmit('/lang fr', chat, locale)).toEqual({
        kind: 'command',
        command: { kind: 'lang', command: '/lang fr', locale: 'fr' },
      })
    })
  },
)
