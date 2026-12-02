import type { Locale } from '@/i18n/locales'

const COMBINING_MARKS = /\p{M}/gu
const NON_WORD = /[^\p{L}\p{N}]+/gu

// Letters NFD leaves whole, folded so typed variants still match
const FOLDS: [string, string][] = [
  ['ı', 'i'],
  ['œ', 'oe'],
  ['æ', 'ae'],
]

export const normalizeText = (text: string, locale: Locale): string =>
  FOLDS.reduce(
    (value, [from, to]) => value.replaceAll(from, to),
    text.toLocaleLowerCase(locale),
  )
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .replace(NON_WORD, ' ')
    .trim()
