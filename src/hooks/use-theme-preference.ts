'use client'

import { useLayoutEffect, useSyncExternalStore } from 'react'
import {
  DEFAULT_THEME_PREFERENCE,
  JS_ATTRIBUTE,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
  parseThemePreference,
  type ThemePreference,
} from '@/lib/theme/preference'

const listeners = new Set<() => void>()
let current: ThemePreference | null = null

const readStored = (): ThemePreference => {
  try {
    return parseThemePreference(localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    return DEFAULT_THEME_PREFERENCE
  }
}

const getSnapshot = (): ThemePreference => {
  current ??= readStored()
  return current
}

const getServerSnapshot = (): ThemePreference => DEFAULT_THEME_PREFERENCE

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const applyToDocument = (preference: ThemePreference) => {
  const root = document.documentElement
  if (preference === 'system') root.removeAttribute(THEME_ATTRIBUTE)
  else root.setAttribute(THEME_ATTRIBUTE, preference)
}

const store = (preference: ThemePreference) => {
  try {
    if (preference === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    // storage refused: the choice still applies for this session
  }
}

export const setThemePreference = (preference: ThemePreference) => {
  current = preference
  applyToDocument(preference)
  store(preference)
  listeners.forEach((listener) => listener())
}

// A remount of <html> (dev, or a locale switch) drops the theme attribute
export const useAppliedTheme = () => {
  useLayoutEffect(() => {
    // A client-rendered page (the 404 shell) never ran the inline script
    document.documentElement.setAttribute(JS_ATTRIBUTE, '')
    applyToDocument(getSnapshot())
  }, [])
}

export const useThemePreference = () => {
  const preference = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  )

  useAppliedTheme()

  return [preference, setThemePreference] as const
}
