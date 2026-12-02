import { describe, expect, test } from 'vitest'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import { EVERYTHING_GROUPS } from '@/components/artifacts/everything/shared'
import { LOCALES } from '@/i18n/locales'

const MESSAGES = { en, tr, fr }

describe('EVERYTHING_GROUPS', () => {
  test('follows the Show everything order from theme.md', () => {
    expect(EVERYTHING_GROUPS).toEqual([
      'summary',
      'skills',
      'projects',
      'experience',
      'credentials',
      'contact',
    ])
  })

  test.each(LOCALES)('gives every group a nav label in %s', (locale) => {
    const nav: Record<string, string> =
      MESSAGES[locale].artifacts.everything.nav
    const missing = EVERYTHING_GROUPS.filter((group) => !nav[group]?.trim())
    expect(missing).toEqual([])
  })
})
