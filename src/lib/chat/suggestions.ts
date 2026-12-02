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
