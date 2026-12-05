import vm from 'node:vm'
import { describe, expect, it } from 'vitest'
import {
  JS_ATTRIBUTE,
  THEME_ATTRIBUTE,
  THEME_SCRIPT,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  isThemePreference,
  parseThemePreference,
} from '@/lib/theme/preference'

const runScriptAttributes = (stored: string | null, storageThrows = false) => {
  const attributes = new Map<string, string>()
  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) =>
        attributes.set(name, value),
    },
  }
  const localStorage = {
    getItem: (key: string) => {
      if (storageThrows) throw new Error('storage denied')
      return key === THEME_STORAGE_KEY ? stored : null
    },
  }
  vm.runInNewContext(THEME_SCRIPT, { document, localStorage })
  return attributes
}

const runScript = (stored: string | null, storageThrows = false) =>
  runScriptAttributes(stored, storageThrows).get(THEME_ATTRIBUTE)

describe('parseThemePreference', () => {
  it('keeps each known preference', () => {
    expect(parseThemePreference('system')).toBe('system')
    expect(parseThemePreference('light')).toBe('light')
    expect(parseThemePreference('dark')).toBe('dark')
  })

  it('falls back to system for missing or unknown values', () => {
    expect(parseThemePreference(null)).toBe('system')
    expect(parseThemePreference(undefined)).toBe('system')
    expect(parseThemePreference('')).toBe('system')
    expect(parseThemePreference('Dark')).toBe('system')
    expect(parseThemePreference('sepia')).toBe('system')
  })
})

describe('isThemePreference', () => {
  it.each(THEME_PREFERENCES)('accepts %s', (value) => {
    expect(isThemePreference(value)).toBe(true)
  })

  it.each([null, undefined, '', 'Dark', 'sepia', 1])('rejects %j', (value) => {
    expect(isThemePreference(value)).toBe(false)
  })
})

describe('THEME_SCRIPT', () => {
  it('applies a stored light or dark theme', () => {
    expect(runScript('light')).toBe('light')
    expect(runScript('dark')).toBe('dark')
  })

  it('leaves the attribute unset for system, missing or unknown values', () => {
    expect(runScript('system')).toBeUndefined()
    expect(runScript(null)).toBeUndefined()
    expect(runScript('sepia')).toBeUndefined()
    expect(runScript('"><script>')).toBeUndefined()
  })

  it('survives storage that throws', () => {
    expect(() => runScript('dark', true)).not.toThrow()
    expect(runScript('dark', true)).toBeUndefined()
  })

  it('marks that JavaScript runs, even when storage throws', () => {
    expect(runScriptAttributes(null).get(JS_ATTRIBUTE)).toBe('')
    expect(runScriptAttributes('dark', true).get(JS_ATTRIBUTE)).toBe('')
  })
})
