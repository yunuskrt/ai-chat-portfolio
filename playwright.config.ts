import { defineConfig, devices } from '@playwright/test'
import type { AppOptions } from '@e2e/support/fixtures'
import { BASE_URL, createServer, SECOND } from '@e2e/support/server'

// A retry would hide a flaky test, and every limit below ends the run
export default defineConfig<AppOptions>({
  testDir: 'e2e',
  // The real model and the deployed site have their own commands
  testIgnore: ['**/live/**', '**/site/**'],
  outputDir: 'test-results/e2e',
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  maxFailures: 10,
  timeout: 30 * SECOND,
  globalTimeout: 600 * SECOND,
  expect: { timeout: 5 * SECOND },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'en-US',
    colorScheme: 'light',
    contextOptions: { reducedMotion: 'reduce' },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      grepInvert: /@mobile/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'mobile',
      grep: /@mobile|@both/,
      use: { ...devices['iPhone 15'] },
    },
  ],
  webServer: createServer({
    // No model, counters or alerts
    OPENAI_API_KEY: '',
    OPENAI_MODEL: '',
    UPSTASH_REDIS_REST_URL: '',
    UPSTASH_REDIS_REST_TOKEN: '',
    SENTRY_DSN: '',
  }),
})
