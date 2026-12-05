export const THEME_STORAGE_KEY = 'theme'
export const THEME_ATTRIBUTE = 'data-theme'
// Set before first paint, so the no-js variant only matches without JS
export const JS_ATTRIBUTE = 'data-js'
export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system'

export type ThemePreference = (typeof THEME_PREFERENCES)[number]

const EXPLICIT_THEMES: ThemePreference[] = ['light', 'dark']

export const isThemePreference = (value: unknown): value is ThemePreference =>
  THEME_PREFERENCES.some((preference) => preference === value)

export const parseThemePreference = (
  value: string | null | undefined,
): ThemePreference =>
  isThemePreference(value) ? value : DEFAULT_THEME_PREFERENCE

export const THEME_SCRIPT = `(function(){var d=document.documentElement;d.setAttribute(${JSON.stringify(JS_ATTRIBUTE)},"");try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(EXPLICIT_THEMES)}.indexOf(t)>-1)d.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)},t)}catch(e){}})()`
