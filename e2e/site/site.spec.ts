import { expect, test } from '@e2e/support/fixtures'
import { VERCEL_PACKAGES, vercelScript } from '@e2e/support/vercel'
import { LOCALES } from '@/i18n/locales'
import { CHAT_ENDPOINT } from '@/lib/agent/client'
import { SITE_URL } from '@/lib/seo/site'

const { host, origin } = new URL(SITE_URL)

const OTHER_ADDRESSES = [
  `http://${host}`,
  `http://www.${host}`,
  `https://www.${host}`,
]

const isLocal = (address = '') => new URL(address).hostname === 'localhost'

for (const address of OTHER_ADDRESSES) {
  test(`${address} leads to the site`, async ({ baseURL, request }) => {
    test.skip(baseURL !== SITE_URL, 'Only the real domain has it')
    const response = await request.get(address)
    expect(response.status()).toBe(200)
    expect(new URL(response.url()).origin).toBe(origin)
  })
}

test('both Vercel scripts load', async ({
  baseURL,
  page,
  request,
  workspace,
}) => {
  test.skip(isLocal(baseURL), 'Only Vercel serves them')
  await workspace.open()
  for (const name of VERCEL_PACKAGES) {
    const address = await vercelScript(page, name).getAttribute('src')
    const response = await request.get(address!)
    expect(response.status(), name).toBe(200)
    expect(response.headers()['content-type'], name).toContain('javascript')
  }
})

for (const locale of LOCALES) {
  test.describe(`/${locale}`, () => {
    test.use({ appLocale: locale })

    test('may be listed by search engines', async ({ request }) => {
      const response = await request.get(`/${locale}`)
      expect(response.status()).toBe(200)
      expect(response.headers()['x-robots-tag'] ?? '').not.toContain('noindex')
    })

    test('answers a chip', async ({ copy, workspace }) => {
      const { chipLabel, reply } = copy.intent('projects')
      await workspace.open()
      await workspace.tapChip(chipLabel!)
      await workspace.idle()
      await expect(workspace.answer()).toContainText(copy.plain(reply))
    })
  })
}

// Refused before the limits and the model, so it costs nothing
test('the chat endpoint refuses an invalid request', async ({ request }) => {
  const response = await request.post(CHAT_ENDPOINT, { data: {} })
  expect(response.status()).toBe(400)
})
