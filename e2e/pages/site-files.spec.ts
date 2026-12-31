import { expect, test } from '@e2e/support/fixtures'
import { LOCALES } from '@/i18n/locales'
import { absoluteUrl } from '@/lib/seo/site'

const ICONS = {
  '/favicon.ico': 'image/x-icon',
  '/icon.svg': 'image/svg+xml',
  '/apple-icon.png': 'image/png',
}

const VERCEL_SCRIPTS = [
  '/_vercel/insights/script.js',
  '/_vercel/speed-insights/script.js',
]

const DEV_PAGES = ['/dev/theme', '/dev/kit', '/dev/canvas']

test('robots.txt and sitemap.xml guide search engines', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots.split('\n')).toEqual(
    expect.arrayContaining([
      'Allow: /',
      'Disallow: /dev',
      `Sitemap: ${absoluteUrl('/sitemap.xml')}`,
    ]),
  )

  const sitemap = await (await request.get('/sitemap.xml')).text()
  const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, address]) => address,
  )
  expect(pages).toEqual(LOCALES.map((locale) => absoluteUrl(`/${locale}`)))
  for (const language of [...LOCALES, 'x-default'])
    expect(sitemap.split(`hreflang="${language}"`)).toHaveLength(
      LOCALES.length + 1,
    )
})

for (const path of ['/en', '/en/missing']) {
  test.describe(`${path} icons`, () => {
    test.use({ missingPath: '/en/missing' })

    test('are linked and load', async ({ page, request }) => {
      await page.goto(path)
      const linked = await page
        .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
      expect(linked.map((address) => address.split('?')[0]).sort()).toEqual(
        Object.keys(ICONS).sort(),
      )
      for (const address of linked) {
        const response = await request.get(address)
        expect(response.status(), address).toBe(200)
        expect(response.headers()['content-type'], address).toBe(
          ICONS[address.split('?')[0] as keyof typeof ICONS],
        )
      }
    })
  })
}

for (const path of DEV_PAGES) {
  test(`${path} is not on the live site`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404)
  })
}

test('the page asks for both Vercel scripts', async ({ page, workspace }) => {
  const asked = VERCEL_SCRIPTS.map((path) =>
    page.waitForRequest((request) => new URL(request.url()).pathname === path),
  )
  await workspace.open()
  await Promise.all(asked)
})
