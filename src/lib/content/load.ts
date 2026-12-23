import { z } from 'zod'
import chatData from '@/content/chat.json'
import portfolioData from '@/content/portfolio.json'
import type { Locale } from '@/i18n/locales'
import { RESERVED_COMMANDS } from '@/lib/chat/artifacts'
import { getArtifactAnchors } from '@/lib/content/anchors'
import {
  applyVariant,
  deriveCitations,
  deriveKeywords,
  meetsCondition,
  type ChatContent,
} from '@/lib/content/chat-derive'
import { getAvailableArtifacts } from '@/lib/content/derived'
import { type Resolved, resolveLocalized } from '@/lib/content/localize'
import {
  chatSchema,
  intentSlashes,
  portfolioSchema,
  type AnchorCitation,
  type Chat,
  type Intent,
  type Portfolio,
} from '@/lib/content/schemas'

type ResolvedProfile = Omit<Resolved<Portfolio['profile']>, 'cv'> & {
  cv: string
}

export type ResolvedPortfolio = Omit<Resolved<Portfolio>, 'profile'> & {
  profile: ResolvedProfile
}

export const parseContent = <Schema extends z.ZodType>(
  schema: Schema,
  data: unknown,
  file: string,
): z.output<Schema> => {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new Error(
      `Invalid content in ${file}\n${z.prettifyError(result.error)}`,
    )
  }
  return result.data
}

export const resolvePortfolio = (
  portfolio: Portfolio,
  locale: Locale,
): ResolvedPortfolio => {
  const {
    profile: { cv, ...profile },
    ...rest
  } = portfolio
  return {
    ...resolveLocalized(rest, locale),
    profile: { ...resolveLocalized(profile, locale), cv: cv[locale] ?? cv.en },
  }
}

const PORTFOLIO = parseContent(
  portfolioSchema,
  portfolioData,
  'src/content/portfolio.json',
)

const RESOLVED_BY_LOCALE = new Map<Locale, ResolvedPortfolio>()

export const getPortfolio = (locale: Locale): ResolvedPortfolio => {
  const cached = RESOLVED_BY_LOCALE.get(locale)
  if (cached) return cached
  const resolved = resolvePortfolio(PORTFOLIO, locale)
  RESOLVED_BY_LOCALE.set(locale, resolved)
  return resolved
}

export type ResolvedFollowUp = { intent: string; question: string }

export type ResolvedIntent = Omit<
  Resolved<Intent>,
  'keywords' | 'followUps' | 'citations' | 'keywordsFrom' | 'when' | 'variants'
> & {
  keywords: { local: string[]; en: string[] }
  citations: AnchorCitation[]
  followUps: ResolvedFollowUp[]
}

export type ResolvedChat = Omit<Resolved<Chat>, 'intents'> & {
  intents: ResolvedIntent[]
}

const CHAT_FILE = 'src/content/chat.json'

// An intent shows while its artifact has content and its condition holds
const isShown = (intent: Intent, content: ChatContent) =>
  getAvailableArtifacts(content).includes(intent.artifact) &&
  (intent.when === undefined || meetsCondition(intent.when, content))

const chatProblems = (chat: Chat, content: ChatContent): string[] => {
  const anchors = getArtifactAnchors(content)
  return chat.intents.flatMap((intent) => [
    ...intentSlashes(intent)
      .filter((slash) => RESERVED_COMMANDS.includes(slash))
      .map(
        (slash) => `${intent.id}: ${slash} is reserved for a built-in command`,
      ),
    ...(isShown(intent, content)
      ? applyVariant(intent, content).citations.flatMap((citation) =>
          'anchor' in citation &&
          !anchors[citation.artifact].includes(citation.anchor)
            ? [
                `${intent.id}: ${citation.artifact} has no anchor "${citation.anchor}"`,
              ]
            : [],
        )
      : []),
  ])
}

export const checkChat = (chat: Chat, content: ChatContent): void => {
  const problems = chatProblems(chat, content)
  if (problems.length === 0) return
  const list = problems.map((problem) => `✖ ${problem}`).join('\n')
  throw new Error(`Invalid content in ${CHAT_FILE}\n${list}`)
}

const withKeywords = (keywords: string[], derived: string[]) => [
  ...new Set([...keywords, ...derived]),
]

const resolveIntent = (
  intent: Intent,
  content: ChatContent,
  locale: Locale,
  kept: Set<string>,
): ResolvedIntent => {
  const shown = applyVariant(intent, content)
  const derived = deriveKeywords(shown.keywordsFrom, content)
  return {
    id: shown.id,
    artifact: shown.artifact,
    ...(shown.chipLabel && { chipLabel: shown.chipLabel[locale] }),
    ...(shown.chipOrder !== undefined && { chipOrder: shown.chipOrder }),
    ...(shown.slash && { slash: shown.slash }),
    keywords: {
      local: withKeywords(shown.keywords[locale], derived),
      en: withKeywords(shown.keywords.en, derived),
    },
    steps: shown.steps,
    reply: shown.reply[locale],
    citations: deriveCitations(shown.citations, content),
    followUps: (shown.followUps ?? [])
      .filter((followUp) => kept.has(followUp.intent))
      .map(({ intent: target, question }) => ({
        intent: target,
        question: question[locale],
      })),
  }
}

export const resolveChat = (
  chat: Chat,
  content: ChatContent,
  locale: Locale,
): ResolvedChat => {
  const intents = chat.intents.filter((intent) => isShown(intent, content))
  const kept = new Set(intents.map(({ id }) => id))
  return {
    avatar: chat.avatar,
    intro: chat.intro[locale],
    fallback: chat.fallback[locale],
    help: resolveLocalized(chat.help, locale),
    intents: intents.map((intent) =>
      resolveIntent(intent, content, locale, kept),
    ),
  }
}

const CHAT = parseContent(chatSchema, chatData, CHAT_FILE)
checkChat(CHAT, PORTFOLIO)

const CHAT_BY_LOCALE = new Map<Locale, ResolvedChat>()

export const getChat = (locale: Locale): ResolvedChat => {
  const cached = CHAT_BY_LOCALE.get(locale)
  if (cached) return cached
  const resolved = resolveChat(CHAT, PORTFOLIO, locale)
  CHAT_BY_LOCALE.set(locale, resolved)
  return resolved
}
