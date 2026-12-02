import type { Locale } from '@/i18n/locales'
import { matchInput, type MatchableIntent } from '@/lib/chat/matcher'
import type { AskSource } from '@/lib/chat/reducer'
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

export type SubmitScript = Pick<ResolvedChat, 'fallback'> & {
  intents: (AskableIntent & MatchableIntent)[]
}

export type SubmitPlan =
  { kind: 'none' } | { kind: 'cv' } | { kind: 'ask'; request: AskRequest }

export const askForIntent = (
  text: string,
  intent: AskableIntent,
): AskRequest => ({
  text,
  source: { kind: 'intent', intentId: intent.id, artifact: intent.artifact },
  stepCount: intent.steps.length,
  wordCount: countWords(intent.reply),
})

export const askForFallback = (text: string, fallback: string): AskRequest => ({
  text,
  source: { kind: 'fallback' },
  stepCount: 0,
  wordCount: countWords(fallback),
})

export const planSubmit = (
  input: string,
  chat: SubmitScript,
  locale: Locale,
): SubmitPlan => {
  const text = input.trim()
  if (text === '') return { kind: 'none' }
  const match = matchInput(text, chat.intents, locale)
  switch (match.kind) {
    case 'cv':
      return { kind: 'cv' }
    case 'intent':
      return { kind: 'ask', request: askForIntent(text, match.intent) }
    case 'fallback':
      return { kind: 'ask', request: askForFallback(text, chat.fallback) }
  }
}
