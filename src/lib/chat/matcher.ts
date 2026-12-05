import { isLocale, type Locale } from '@/i18n/locales'
import {
  CV_COMMAND,
  HELP_COMMAND,
  LANG_COMMAND,
  THEME_COMMAND,
} from '@/lib/chat/artifacts'
import { normalizeText } from '@/lib/chat/normalize'
import type { ResolvedIntent } from '@/lib/content/load'
import { isThemePreference, type ThemePreference } from '@/lib/theme/preference'

export const MIN_PREFIX_LENGTH = 4

export type MatchableIntent = Pick<ResolvedIntent, 'slash' | 'keywords'>

export type MatchResult<T extends MatchableIntent = ResolvedIntent> =
  | { kind: 'intent'; intent: T }
  | { kind: 'cv' }
  | { kind: 'help' }
  | { kind: 'theme'; theme: ThemePreference }
  | { kind: 'lang'; locale: Locale }
  | { kind: 'fallback' }

const FALLBACK = { kind: 'fallback' } as const

const matchesKeyword = (input: string, keyword: string) => {
  if (keyword === '') return false
  const padded = ` ${input} `
  return keyword.length < MIN_PREFIX_LENGTH
    ? padded.includes(` ${keyword} `)
    : padded.includes(` ${keyword}`)
}

const findByKeywords = <T extends MatchableIntent>(
  input: string,
  intents: readonly T[],
  pick: (intent: T) => string[],
  locale: Locale,
) =>
  intents.find((intent) =>
    pick(intent).some((keyword) =>
      matchesKeyword(input, normalizeText(keyword, locale)),
    ),
  )

const matchSlash = <T extends MatchableIntent>(
  input: string,
  intents: readonly T[],
): MatchResult<T> => {
  const [command, argument = ''] = input.toLowerCase().split(/\s+/)
  switch (command) {
    case CV_COMMAND:
      return { kind: 'cv' }
    case HELP_COMMAND:
      return { kind: 'help' }
    case THEME_COMMAND:
      return isThemePreference(argument)
        ? { kind: 'theme', theme: argument }
        : FALLBACK
    case LANG_COMMAND:
      return isLocale(argument) ? { kind: 'lang', locale: argument } : FALLBACK
  }
  const intent = intents.find((item) => item.slash === command)
  return intent ? { kind: 'intent', intent } : FALLBACK
}

export const matchInput = <T extends MatchableIntent>(
  input: string,
  intents: readonly T[],
  locale: Locale,
): MatchResult<T> => {
  const trimmed = input.trim()
  if (trimmed === '') return FALLBACK
  if (trimmed.startsWith('/')) return matchSlash(trimmed, intents)
  const text = normalizeText(trimmed, locale)
  const intent =
    findByKeywords(text, intents, (item) => item.keywords.local, locale) ??
    (locale === 'en'
      ? undefined
      : findByKeywords(text, intents, (item) => item.keywords.en, 'en'))
  return intent ? { kind: 'intent', intent } : FALLBACK
}
