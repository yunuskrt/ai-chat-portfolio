import { describe, expect, test } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import { getPortfolio } from '@/lib/content/load'
import { buildPersonJsonLd, serializeJsonLd } from '@/lib/seo/person'

const buildFor = (locale: (typeof LOCALES)[number]) =>
  buildPersonJsonLd(getPortfolio(locale), locale)

describe('buildPersonJsonLd', () => {
  test('is a schema.org Person built from content', () => {
    const { profile, contact } = getPortfolio('en')
    const person = buildFor('en')
    expect(person).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.fullName,
      alternateName: profile.name,
      jobTitle: profile.headline,
      description: profile.pitch,
      url: 'https://yunuskerestecioglu.com/en',
      email: `mailto:${contact.email}`,
      sameAs: contact.links.map((link) => link.url),
    })
    expect(person.image).toBe(`https://yunuskerestecioglu.com${profile.photo}`)
  })

  test.each(LOCALES)('uses %s text for localized fields', (locale) => {
    const { profile, education } = getPortfolio(locale)
    const person = buildFor(locale)
    expect(person.jobTitle).toBe(profile.headline)
    expect(person.homeLocation.name).toBe(profile.location)
    expect(person.knowsLanguage).toEqual(
      profile.spokenLanguages.map((language) => language.name),
    )
    expect(person.alumniOf.map((school) => school.name)).toEqual(
      education.map((entry) => entry.school),
    )
    expect(person.url).toBe(`https://yunuskerestecioglu.com/${locale}`)
  })

  test('lists each skill once', () => {
    const { knowsAbout } = buildFor('en')
    expect(new Set(knowsAbout).size).toBe(knowsAbout.length)
    expect(knowsAbout.length).toBeGreaterThan(0)
  })

  test('never includes the phone number', () => {
    const { contact } = getPortfolio('en')
    const json = JSON.stringify(buildFor('en'))
    expect(json).not.toContain('telephone')
    if (contact.phone) expect(json).not.toContain(contact.phone)
  })
})

describe('buildPersonJsonLd with edge-case content', () => {
  const content = getPortfolio('en')

  test('merges a skill listed in two groups into one entry', () => {
    const person = buildPersonJsonLd(
      {
        ...content,
        skills: [
          { area: 'AI', items: ['Python', 'LangChain'] },
          { area: 'Back-end', items: ['Python', 'Go'] },
        ],
      },
      'en',
    )
    expect(person.knowsAbout).toEqual(['Python', 'LangChain', 'Go'])
  })

  test('gives empty lists when content has no links or languages', () => {
    const person = buildPersonJsonLd(
      {
        ...content,
        contact: { ...content.contact, links: [] },
        profile: { ...content.profile, spokenLanguages: [] },
      },
      'en',
    )
    expect(person.sameAs).toEqual([])
    expect(person.knowsLanguage).toEqual([])
  })
})

describe('serializeJsonLd', () => {
  test('escapes "<" so a value cannot close the script tag', () => {
    const json = serializeJsonLd({ name: '</script><b>' })
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual({ name: '</script><b>' })
  })
})
