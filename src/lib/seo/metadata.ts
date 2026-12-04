import type { Metadata } from 'next'
import { LOCALES, type Locale } from '@/i18n/locales'
import type { ResolvedPortfolio } from '@/lib/content/load'
import { buildAlternates, localePath } from '@/lib/seo/alternates'
import { OG_LOCALES, SITE_URL } from '@/lib/seo/site'

type MetadataProfile = Pick<
  ResolvedPortfolio['profile'],
  'name' | 'headline' | 'pitch'
>

export const buildTitle = ({ name, headline }: MetadataProfile): string =>
  `${name} — ${headline}`

export const buildMetadata = (
  profile: MetadataProfile,
  locale: Locale,
): Metadata => {
  const title = buildTitle(profile)
  const description = profile.pitch

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: buildAlternates(locale),
    openGraph: {
      type: 'profile',
      siteName: profile.name,
      title,
      description,
      url: localePath(locale),
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map(
        (other) => OG_LOCALES[other],
      ),
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}
