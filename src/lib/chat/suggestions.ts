import type { ResolvedIntent } from '@/lib/content/load'

export const FALLBACK_CHIP_COUNT = 3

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
