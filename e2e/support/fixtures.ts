import { expect, test as base } from '@playwright/test'
import { createCopy, type Copy } from '@e2e/support/copy'
import { ModelMock } from '@e2e/support/mock-chat'
import { Workspace } from '@e2e/support/workspace'
import type { Locale } from '@/i18n/locales'
import { CHAT_ENDPOINT } from '@/lib/agent/client'

export type AppOptions = {
  appLocale: Locale
  // Only the test of the real endpoint turns this on
  allowEndpoint: boolean
  // An address meant to be missing: the browser logs its 404 as an error
  missingPath: string | null
}

type AppFixtures = {
  copy: Copy
  guard: void
  model: ModelMock
  workspace: Workspace
}

// Vercel may serve them from an address of its own, outside /_vercel
const isVercelScript = ({ pathname }: URL) =>
  pathname.startsWith('/_vercel/') ||
  (pathname.endsWith('.js') && !pathname.startsWith('/_next/'))

export const test = base.extend<AppOptions & AppFixtures>({
  appLocale: ['en', { option: true }],
  allowEndpoint: [false, { option: true }],
  missingPath: [null, { option: true }],

  copy: async ({ appLocale }, provide) => {
    await provide(createCopy(appLocale))
  },

  // Fails any test whose page breaks, or that calls the endpoint for real
  guard: [
    async ({ page, allowEndpoint, missingPath }, provide) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(`Page: ${error.message}`))
      page.on('console', (message) => {
        if (message.type() !== 'error') return
        const { url } = message.location()
        const isMissing = url !== '' && new URL(url).pathname === missingPath
        if (!isMissing) problems.push(`Console: ${message.text()}`)
      })
      page.on('request', (request) => {
        const isEndpoint = new URL(request.url()).pathname === CHAT_ENDPOINT
        if (isEndpoint && !allowEndpoint)
          problems.push('The page called the real chat endpoint')
      })
      // Both Vercel scripts stay empty, so no test visit is counted
      await page.route(isVercelScript, (route) =>
        route.fulfill({ contentType: 'text/javascript', body: '' }),
      )
      await provide()
      expect(problems).toEqual([])
    },
    { auto: true },
  ],

  model: async ({ page }, provide) => {
    const model = new ModelMock(page)
    await model.install()
    await provide(model)
  },

  workspace: async ({ page, copy, isMobile }, provide) => {
    await provide(new Workspace(page, copy, isMobile))
  },
})

export { expect }

// Motion is off by default, so answers appear at once
export const WITH_MOTION = {
  contextOptions: { reducedMotion: 'no-preference' },
} as const
