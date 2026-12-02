import { describe, expect, test } from 'vitest'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import { LOCALES } from '@/i18n/locales'
import {
  filterCommands,
  isSlashQuery,
  listCommands,
  moveHighlight,
} from '@/lib/chat/commands'
import { getChat, resolveChat } from '@/lib/content/load'
import { chatSchema, portfolioSchema } from '@/lib/content/schemas'

const names = (commands: { command: string }[]) =>
  commands.map(({ command }) => command)

const COMMANDS = listCommands(getChat('en').intents)

describe('listCommands', () => {
  test('follows the artifact order with /cv just before /all', () => {
    expect(names(COMMANDS)).toEqual([
      '/summary',
      '/projects',
      '/experience',
      '/certs',
      '/contact',
      '/cv',
      '/all',
    ])
  })

  test.each(LOCALES)('%s lists the same untranslated commands', (locale) => {
    expect(listCommands(getChat(locale).intents)).toEqual(COMMANDS)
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
    const commands = listCommands([
      { id: 'skills', artifact: 'experience' },
      { id: 'contact', artifact: 'contact', slash: '/contact' },
    ])
    expect(names(commands)).toEqual(['/contact', '/cv'])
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
    expect(names(listCommands(chat.intents))).not.toContain('/certs')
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
})

describe('filterCommands', () => {
  test('keeps commands that start with the query, ignoring case', () => {
    expect(filterCommands(COMMANDS, '/')).toEqual(COMMANDS)
    expect(names(filterCommands(COMMANDS, '/EX'))).toEqual(['/experience'])
    expect(names(filterCommands(COMMANDS, '/c'))).toEqual([
      '/certs',
      '/contact',
      '/cv',
    ])
    expect(filterCommands(COMMANDS, '/xyz')).toEqual([])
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
