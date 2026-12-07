import type { Locale } from '@/i18n/locales'
import {
  CV_SLASH,
  langCommand,
  themeCommand,
  type SlashCommand,
} from '@/lib/chat/commands'
import { matchInput, type MatchableIntent } from '@/lib/chat/matcher'
import type { AskSource, PrewrittenSource } from '@/lib/chat/reducer'
import { countWords } from '@/lib/chat/timing'
import type { ResolvedChat, ResolvedIntent } from '@/lib/content/load'

export type AskRequest = {
  text: string
  source: AskSource
  stepCount: number
  wordCount: number
}

export type AskableIntent = Pick<
  ResolvedIntent,
  'id' | 'artifact' | 'reply' | 'steps'
>

export type HelpAnswer = ResolvedChat['help']

export type SubmitScript = Pick<ResolvedChat, 'fallback' | 'help'> & {
  intents: (AskableIntent & MatchableIntent)[]
}

export type PrewrittenRequest = AskRequest & { source: PrewrittenSource }

// A command runs without a chat answer: the CV, a theme or a language
export type SubmitPlan =
  | { kind: 'none' }
  | { kind: 'command'; command: SlashCommand }
  | { kind: 'ask'; request: AskRequest }
  | { kind: 'model'; text: string }

export const askForIntent = (
  text: string,
  intent: AskableIntent,
): PrewrittenRequest => ({
  text,
  source: { kind: 'intent', intentId: intent.id, artifact: intent.artifact },
  stepCount: intent.steps.length,
  wordCount: countWords(intent.reply),
})

export const askForFallback = (
  text: string,
  fallback: string,
): PrewrittenRequest => ({
  text,
  source: { kind: 'fallback' },
  stepCount: 0,
  wordCount: countWords(fallback),
})

export const askForHelp = (
  text: string,
  help: HelpAnswer,
): PrewrittenRequest => ({
  text,
  source: { kind: 'help' },
  stepCount: help.steps.length,
  wordCount: countWords(help.reply),
})

export const planSubmit = (
  input: string,
  chat: SubmitScript,
  locale: Locale,
): SubmitPlan => {
  const text = input.trim()
  if (text === '') return { kind: 'none' }
  if (!text.startsWith('/')) return { kind: 'model', text }
  const match = matchInput(text, chat.intents, locale)
  switch (match.kind) {
    case 'cv':
      return { kind: 'command', command: CV_SLASH }
    case 'theme':
      return { kind: 'command', command: themeCommand(match.theme) }
    case 'lang':
      return { kind: 'command', command: langCommand(match.locale) }
    case 'help':
      return { kind: 'ask', request: askForHelp(text, chat.help) }
    case 'intent':
      return { kind: 'ask', request: askForIntent(text, match.intent) }
    case 'fallback':
      return { kind: 'ask', request: askForFallback(text, chat.fallback) }
  }
}

// What a typed question becomes when the model can't answer it
export const planFallback = (
  text: string,
  chat: SubmitScript,
  locale: Locale,
): PrewrittenRequest => {
  const match = matchInput(text, chat.intents, locale)
  return match.kind === 'intent'
    ? askForIntent(text, match.intent)
    : askForFallback(text, chat.fallback)
}
