import type { Locale } from '@/i18n/locales'
import type { ResolvedPortfolio } from '@/lib/content/load'
import { localePath } from '@/lib/seo/alternates'
import { absoluteUrl } from '@/lib/seo/site'

type PersonContent = Pick<
  ResolvedPortfolio,
  'profile' | 'contact' | 'skills' | 'education'
>

// Escapes "<" so no content can close the script tag
export const serializeJsonLd = (data: object): string =>
  JSON.stringify(data).replace(/</g, '\\u003c')

export const buildPersonJsonLd = (
  { profile, contact, skills, education }: PersonContent,
  locale: Locale,
) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.fullName,
  alternateName: profile.name,
  jobTitle: profile.headline,
  description: profile.pitch,
  url: absoluteUrl(localePath(locale)),
  image: absoluteUrl(profile.photo),
  email: `mailto:${contact.email}`,
  sameAs: contact.links.map((link) => link.url),
  homeLocation: { '@type': 'Place', name: profile.location },
  knowsLanguage: profile.spokenLanguages.map((language) => language.name),
  knowsAbout: [...new Set(skills.flatMap((group) => group.items))],
  alumniOf: education.map((entry) => ({
    '@type': 'EducationalOrganization',
    name: entry.school,
    url: entry.url,
  })),
})
