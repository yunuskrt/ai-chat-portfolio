import { expect, test } from '@e2e/support/fixtures'
import { VERCEL_PACKAGES, vercelScript } from '@e2e/support/vercel'
import { LOCALES } from '@/i18n/locales'
import { absoluteUrl } from '@/lib/seo/site'

// Vercel sends the .ico under its other official type
const ICONS = {
  '/favicon.ico': ['image/x-icon', 'image/vnd.microsoft.icon'],
  '/icon.svg': ['image/svg+xml'],
  '/apple-icon.png': ['image/png'],
}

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
        expect(
          ICONS[address.split('?')[0] as keyof typeof ICONS],
          address,
        ).toContain(response.headers()['content-type'])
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
  await workspace.open()
  for (const name of VERCEL_PACKAGES)
    await expect(vercelScript(page, name)).toHaveAttribute('src', /\.js$/)
})
