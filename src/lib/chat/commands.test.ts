import { describe, expect, test } from 'vitest'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import {
  filterCommands,
  isSlashQuery,
  listCommands,
  moveHighlight,
} from '@/lib/chat/commands'
import { getChat, getPortfolio, resolveChat } from '@/lib/content/load'
import { chatSchema, portfolioSchema } from '@/lib/content/schemas'

const names = (commands: { command: string }[]) =>
  commands.map(({ command }) => command)

const COMMANDS = listCommands(getChat('en').intents, 'en')

// /certs shows only while the content has a certificate
const CERTS = getPortfolio('en').certificates.length > 0 ? ['/certs'] : []

const CERTIFICATE = {
  id: 'cert',
  name: 'Cert',
  issuer: 'Issuer',
  date: '2026-01',
  verifyUrl: 'https://example.com/verify',
  purpose: { en: 'Why en', tr: 'Why tr', fr: 'Why fr' },
  skills: ['Python'],
  image: '/credentials/cert.webp',
}

const ARTIFACT_COMMANDS = [
  '/summary',
  '/projects',
  '/experience',
  ...CERTS,
  '/contact',
  '/cv',
  '/all',
]

const THEME_COMMANDS = ['/theme system', '/theme light', '/theme dark']

describe('listCommands', () => {
  test('follows the artifact order, then help, theme and language', () => {
    expect(names(COMMANDS)).toEqual([
      ...ARTIFACT_COMMANDS,
      '/help',
      ...THEME_COMMANDS,
      '/lang tr',
      '/lang fr',
    ])
  })

  test.each([
    ['en', ['/lang tr', '/lang fr']],
    ['tr', ['/lang en', '/lang fr']],
    ['fr', ['/lang en', '/lang tr']],
  ] as const)('leaves out the current language on %s', (locale, langs) => {
    const commands = names(listCommands(getChat(locale).intents, locale))
    expect(commands).toEqual([
      ...ARTIFACT_COMMANDS,
      '/help',
      ...THEME_COMMANDS,
      ...langs,
    ])
  })

  test('carries each theme and language as a value', () => {
    expect(COMMANDS.find(({ command }) => command === '/theme dark')).toEqual({
      kind: 'theme',
      command: '/theme dark',
      theme: 'dark',
    })
    expect(COMMANDS.find(({ command }) => command === '/lang tr')).toEqual({
      kind: 'lang',
      command: '/lang tr',
      locale: 'tr',
    })
    expect(COMMANDS.find(({ kind }) => kind === 'help')).toEqual({
      kind: 'help',
      command: '/help',
    })
  })

  test('carries each target', () => {
    expect(COMMANDS[1]).toEqual({
      kind: 'intent',
      command: '/projects',
      intentId: 'projects',
      artifact: 'projects',
    })
    expect(COMMANDS.find(({ kind }) => kind === 'cv')).toEqual({
      kind: 'cv',
      command: '/cv',
    })
  })

  test('leaves out intents without a slash command', () => {
    const commands = listCommands(
      [
        { id: 'skills', artifact: 'experience' },
        { id: 'contact', artifact: 'contact', slash: '/contact' },
      ],
      'en',
    )
    expect(names(commands).slice(0, 3)).toEqual(['/contact', '/cv', '/help'])
  })

  test('hides the command of an empty section', () => {
    const portfolio = portfolioSchema.parse(portfolioData)
    const empty = {
      ...portfolio,
      certificates: [],
      education: [],
      profile: { ...portfolio.profile, spokenLanguages: [] },
    }
    const chat = resolveChat(chatSchema.parse(chatData), empty, 'en')
    expect(names(listCommands(chat.intents, 'en'))).not.toContain('/certs')
  })

  test.each([
    [[], false],
    [[CERTIFICATE], true],
  ] as const)('lists /certs only with a certificate', (certificates, shown) => {
    const portfolio = portfolioSchema.parse(portfolioData)
    const content = { ...portfolio, certificates: [...certificates] }
    const chat = resolveChat(chatSchema.parse(chatData), content, 'en')
    expect(names(listCommands(chat.intents, 'en')).includes('/certs')).toBe(
      shown,
    )
  })
})

describe('isSlashQuery', () => {
  test('is true for one slash word only', () => {
    expect(isSlashQuery('/')).toBe(true)
    expect(isSlashQuery('/ex')).toBe(true)
    expect(isSlashQuery('/projects now')).toBe(false)
    expect(isSlashQuery('hello')).toBe(false)
    expect(isSlashQuery(' /ex')).toBe(false)
  })

  test('stays open for one argument after /theme and /lang', () => {
    expect(isSlashQuery('/theme ')).toBe(true)
    expect(isSlashQuery('/theme d')).toBe(true)
    expect(isSlashQuery('/THEME dark')).toBe(true)
    expect(isSlashQuery('/lang tr')).toBe(true)
    expect(isSlashQuery('/theme dark now')).toBe(false)
    expect(isSlashQuery('/help me')).toBe(false)
    expect(isSlashQuery('/them d')).toBe(false)
  })
})

describe('filterCommands', () => {
  test('keeps commands that start with the query, ignoring case', () => {
    expect(filterCommands(COMMANDS, '/')).toEqual(COMMANDS)
    expect(names(filterCommands(COMMANDS, '/EX'))).toEqual(['/experience'])
    expect(names(filterCommands(COMMANDS, '/c'))).toEqual([
      ...CERTS,
      '/contact',
      '/cv',
    ])
    expect(filterCommands(COMMANDS, '/xyz')).toEqual([])
  })

  test('narrows the argument rows as the argument is typed', () => {
    expect(names(filterCommands(COMMANDS, '/th'))).toEqual(THEME_COMMANDS)
    expect(names(filterCommands(COMMANDS, '/theme d'))).toEqual(['/theme dark'])
    expect(names(filterCommands(COMMANDS, '/l'))).toEqual([
      '/lang tr',
      '/lang fr',
    ])
    expect(names(filterCommands(COMMANDS, '/h'))).toEqual(['/help'])
  })
})

describe('moveHighlight', () => {
  test('wraps at both ends', () => {
    expect(moveHighlight(0, 1, 3)).toBe(1)
    expect(moveHighlight(2, 1, 3)).toBe(0)
    expect(moveHighlight(0, -1, 3)).toBe(2)
  })

  test('stays at zero with nothing to highlight', () => {
    expect(moveHighlight(0, 1, 0)).toBe(0)
    expect(moveHighlight(0, -1, 0)).toBe(0)
  })
})
