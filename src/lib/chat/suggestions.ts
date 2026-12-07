import type { Message } from '@/lib/chat/reducer'
import type { ResolvedIntent } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'

export const FALLBACK_CHIP_COUNT = 3

// Intent ids match these artifact ids, as do the askNext message keys
export const ASK_NEXT = [
  'projects',
  'experience',
  'credentials',
  'contact',
] as const satisfies readonly ArtifactId[]

export type AskNextId = (typeof ASK_NEXT)[number]

export const listAskNext = <T extends Pick<ResolvedIntent, 'id'>>(
  intents: readonly T[],
): (T & { id: AskNextId })[] =>
  ASK_NEXT.flatMap((id) => {
    const intent = intents.find((candidate) => candidate.id === id)
    return intent ? [{ ...intent, id }] : []
  })

type ChipIntent = Pick<ResolvedIntent, 'chipLabel' | 'chipOrder'>

export type Chip<T extends ChipIntent> = T & { chipLabel: string }

export const listChips = <T extends ChipIntent>(
  intents: readonly T[],
): Chip<T>[] =>
  intents
    .filter((intent): intent is Chip<T> => Boolean(intent.chipLabel))
    .sort(
      (a, b) =>
        (a.chipOrder ?? Number.MAX_SAFE_INTEGER) -
        (b.chipOrder ?? Number.MAX_SAFE_INTEGER),
    )

export const fallbackChips = <T extends ChipIntent>(intents: readonly T[]) =>
  listChips(intents).slice(0, FALLBACK_CHIP_COUNT)

type FollowUpIntent = Pick<ResolvedIntent, 'id' | 'artifact' | 'followUps'>

export type FollowUps<T> = {
  messageId: string
  chips: (T & { chipLabel: string })[]
}

// A model answer counts as the first intent showing the same artifact
const answeredIntent = (
  message: Message,
  intents: readonly FollowUpIntent[],
): string | null => {
  if (message.kind !== 'assistant') return null
  const { source, generated } = message
  if (source.kind === 'intent') return source.intentId
  if (source.kind !== 'model' || !generated?.artifact) return null
  const { artifact } = generated
  return intents.find((intent) => intent.artifact === artifact)?.id ?? null
}

const answeredIntents = (
  messages: readonly Message[],
  intents: readonly FollowUpIntent[],
) =>
  new Set(messages.flatMap((message) => answeredIntent(message, intents) ?? []))

// Only the newest finished answer has follow-ups; asked ones are skipped
export const listFollowUps = <T extends FollowUpIntent>(
  messages: readonly Message[],
  intents: readonly T[],
): FollowUps<T> | null => {
  const last = messages.at(-1)
  if (last?.kind !== 'assistant' || last.phase !== 'done') return null
  const intentId = answeredIntent(last, intents)
  if (intentId === null) return null
  const current = intents.find(({ id }) => id === intentId)
  const answered = answeredIntents(messages, intents)
  const chips = (current?.followUps ?? []).flatMap(({ intent, question }) => {
    const target = intents.find(({ id }) => id === intent)
    if (!target || answered.has(intent)) return []
    return [{ ...target, chipLabel: question }]
  })
  return chips.length > 0 ? { messageId: last.id, chips } : null
}
