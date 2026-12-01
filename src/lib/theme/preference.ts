export const THEME_STORAGE_KEY = 'theme'
export const THEME_ATTRIBUTE = 'data-theme'
export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system'

export type ThemePreference = (typeof THEME_PREFERENCES)[number]

const EXPLICIT_THEMES: ThemePreference[] = ['light', 'dark']

const isThemePreference = (value: unknown): value is ThemePreference =>
  THEME_PREFERENCES.some((preference) => preference === value)

export const parseThemePreference = (
  value: string | null | undefined,
): ThemePreference =>
  isThemePreference(value) ? value : DEFAULT_THEME_PREFERENCE

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(EXPLICIT_THEMES)}.indexOf(t)>-1)document.documentElement.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)},t)}catch(e){}})()`
