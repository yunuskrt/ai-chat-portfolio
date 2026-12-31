import { createCopy } from '@e2e/support/copy'
import { expect, test } from '@e2e/support/fixtures'
import { LOCALES, type Locale } from '@/i18n/locales'
import { absoluteUrl } from '@/lib/seo/site'

const FIRST_VISITS: Record<string, Locale> = {
  'tr-TR': 'tr',
  'fr-CA': 'fr',
  'en-GB': 'en',
  'de-DE': 'en',
}

for (const [locale, expected] of Object.entries(FIRST_VISITS)) {
  test.describe(`a ${locale} browser`, () => {
    test.use({ locale })

    test(`starts at /${expected}`, async ({ page }) => {
      await page.goto('/')
      await expect(page).toHaveURL(new RegExp(`/${expected}$`))
      await expect(page.locator('html')).toHaveAttribute('lang', expected)
    })
  })
}

for (const locale of LOCALES) {
  test(`/${locale} describes itself to search engines`, async ({ page }) => {
    const { contact, profile } = createCopy(locale).portfolio
    const title = `${profile.name} — ${profile.headline}`
    const address = absoluteUrl(`/${locale}`)
    const meta = (key: string) =>
      page.locator(`meta[name="${key}"], meta[property="${key}"]`)
    await page.goto(`/${locale}`)

    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      address,
    )
    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((links) =>
        links.map((link) => [
          link.getAttribute('hreflang'),
          link.getAttribute('href'),
        ]),
      )
    expect(Object.fromEntries(alternates)).toEqual({
      en: absoluteUrl('/en'),
      tr: absoluteUrl('/tr'),
      fr: absoluteUrl('/fr'),
      'x-default': absoluteUrl('/en'),
    })

    for (const [key, content] of Object.entries({
      description: profile.pitch,
      'og:title': title,
      'og:description': profile.pitch,
      'og:url': address,
      'twitter:card': 'summary_large_image',
    }))
      await expect(meta(key)).toHaveAttribute('content', content)

    const person = JSON.parse(
      (await page
        .locator('script[type="application/ld+json"]')
        .textContent()) ?? '{}',
    )
    expect(person).toMatchObject({
      '@type': 'Person',
      name: profile.fullName,
      jobTitle: profile.headline,
      url: address,
      image: absoluteUrl(profile.photo),
      sameAs: contact.links.map(({ url }) => url),
    })
  })

  test(`/${locale} has a share image`, async ({ page, request }) => {
    await page.goto(`/${locale}`)
    const address = await page
      .locator('meta[property="og:image"]')
      .getAttribute('content')
    const { origin, pathname, search } = new URL(address!)
    expect(origin).toBe(new URL(absoluteUrl('/')).origin)

    const response = await request.get(`${pathname}${search}`)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('image/png')
  })
}
