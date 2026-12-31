import type { Page } from '@playwright/test'

export const VERCEL_PACKAGES = ['@vercel/analytics', '@vercel/speed-insights']

// Found by package, as Vercel can choose the address of each script
export const vercelScript = (page: Page, name: string) =>
  page.locator(`script[data-sdkn^="${name}"]`)
