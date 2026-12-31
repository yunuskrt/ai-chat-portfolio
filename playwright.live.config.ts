import { defineConfig, devices } from '@playwright/test'
import type { AppOptions } from '@e2e/support/fixtures'
import { BASE_URL, createServer, SECOND } from '@e2e/support/server'

// A reserved address: the check has its own 40 questions a day
const TEST_VISITOR = '192.0.2.32'

// Asks the real model: every limit here ends the run, none repeats it
export default defineConfig<AppOptions>({
  testDir: 'e2e/live',
  outputDir: 'test-results/live',
  forbidOnly: true,
  workers: 1,
  retries: 0,
  repeatEach: 1,
  maxFailures: 1,
  timeout: 300 * SECOND,
  globalTimeout: 300 * SECOND,
  expect: { timeout: 5 * SECOND },
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: BASE_URL,
    viewport: { width: 1280, height: 800 },
    actionTimeout: 5 * SECOND,
    navigationTimeout: 10 * SECOND,
    contextOptions: { reducedMotion: 'reduce' },
    extraHTTPHeaders: { 'x-vercel-forwarded-for': TEST_VISITOR },
  },
  webServer: {
    // The key and the counters come from .env.local; alerts stay off
    ...createServer({ SENTRY_DSN: '', VERCEL_ENV: '' }),
    // Shows the outcome line of each question: time, rounds and tokens
    stdout: 'pipe',
  },
})
