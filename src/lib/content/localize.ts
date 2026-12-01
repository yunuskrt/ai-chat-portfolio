import { LOCALES, type Locale } from '@/i18n/locales'
import type { Localized } from '@/lib/content/schemas'

export type Resolved<T> = T extends Localized
  ? string
  : T extends readonly (infer Item)[]
    ? Resolved<Item>[]
    : T extends object
      ? { [Key in keyof T]: Resolved<T[Key]> }
      : T

export const localize = (field: Localized, locale: Locale): string =>
  field[locale]

export const isLocalized = (value: unknown): value is Localized => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  return (
    Object.keys(record).length === LOCALES.length &&
    LOCALES.every((locale) => typeof record[locale] === 'string')
  )
}

export const resolveLocalized = <T>(value: T, locale: Locale): Resolved<T> => {
  if (isLocalized(value)) return localize(value, locale) as Resolved<T>
  if (Array.isArray(value)) {
    return value.map((item) => resolveLocalized(item, locale)) as Resolved<T>
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).map(([key, child]) => [
      key,
      resolveLocalized(child, locale),
    ])
    return Object.fromEntries(entries) as Resolved<T>
  }
  return value as Resolved<T>
}
