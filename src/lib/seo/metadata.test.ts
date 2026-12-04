import { describe, expect, test } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import { getPortfolio } from '@/lib/content/load'
import { buildMetadata, buildTitle } from '@/lib/seo/metadata'

describe('buildMetadata', () => {
  test.each(LOCALES)('uses %s content for title and description', (locale) => {
    const { profile } = getPortfolio(locale)
    const metadata = buildMetadata(profile, locale)
    expect(metadata.title).toBe(`${profile.name} — ${profile.headline}`)
    expect(metadata.description).toBe(profile.pitch)
    expect(metadata.alternates?.canonical).toBe(`/${locale}`)
  })

  test('sets the Open Graph locale and the other two as alternates', () => {
    const metadata = buildMetadata(getPortfolio('tr').profile, 'tr')
    expect(metadata.openGraph).toMatchObject({
      type: 'profile',
      url: '/tr',
      locale: 'tr_TR',
      alternateLocale: ['en_US', 'fr_FR'],
    })
  })

  test.each([
    ['en', 'en_US', ['tr_TR', 'fr_FR']],
    ['fr', 'fr_FR', ['en_US', 'tr_TR']],
  ] as const)(
    '%s never lists itself as an alternate',
    (locale, own, others) => {
      const metadata = buildMetadata(getPortfolio(locale).profile, locale)
      expect(metadata.openGraph).toMatchObject({
        locale: own,
        alternateLocale: others,
      })
    },
  )

  test('uses a large-image Twitter card with the same title', () => {
    const { profile } = getPortfolio('fr')
    const metadata = buildMetadata(profile, 'fr')
    expect(metadata.twitter).toMatchObject({
      card: 'summary_large_image',
      title: buildTitle(profile),
    })
  })

  test('resolves relative URLs against the site URL', () => {
    const metadata = buildMetadata(getPortfolio('en').profile, 'en')
    expect(metadata.metadataBase?.toString()).toBe(
      'https://yunuskerestecioglu.com/',
    )
  })
})
