import { defineConfig, devices } from '@playwright/test'
import type { AppOptions } from '@e2e/support/fixtures'

const PORT = 3100
const SECOND = 1000

// A retry would hide a flaky test, and every limit below ends the run
export default defineConfig<AppOptions>({
  testDir: 'e2e',
  outputDir: 'test-results',
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  maxFailures: 10,
  timeout: 30 * SECOND,
  globalTimeout: 600 * SECOND,
  expect: { timeout: 5 * SECOND },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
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
  webServer: {
    command: `npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}/en`,
    timeout: 60 * SECOND,
    reuseExistingServer: false,
    // Empty values win over .env.local: no model, counters or alerts
    env: {
      OPENAI_API_KEY: '',
      OPENAI_MODEL: '',
      UPSTASH_REDIS_REST_URL: '',
      UPSTASH_REDIS_REST_TOKEN: '',
      SENTRY_DSN: '',
    },
  },
})
