import { defineConfig, devices } from '@playwright/test'
import type { AppOptions } from '@e2e/support/fixtures'
import { SECOND } from '@e2e/support/server'
import { SITE_URL } from '@/lib/seo/site'

// Checks the deployed site once: no server, no model, no retries
export default defineConfig<AppOptions>({
  testDir: 'e2e',
  testMatch: [
    '**/site/*.spec.ts',
    '**/pages/languages.spec.ts',
    '**/pages/site-files.spec.ts',
    '**/artifacts/files.spec.ts',
  ],
  outputDir: 'test-results/site',
  forbidOnly: true,
  fullyParallel: true,
  workers: 2,
  retries: 0,
  // Enough to see a pattern; a site that is down ends the run early
  maxFailures: 5,
  timeout: 20 * SECOND,
  globalTimeout: 120 * SECOND,
  expect: { timeout: 10 * SECOND },
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.SITE_CHECK_URL || SITE_URL,
    viewport: { width: 1280, height: 800 },
    locale: 'en-US',
    colorScheme: 'light',
    contextOptions: { reducedMotion: 'reduce' },
  },
})
