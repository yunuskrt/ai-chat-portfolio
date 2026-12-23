import 'server-only'
import type { Locale } from '@/i18n/locales'
import { getArtifactAnchors } from '@/lib/content/anchors'
import { getAvailableArtifacts } from '@/lib/content/derived'
import { getPortfolio, type ResolvedPortfolio } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'

export const SECTION_IDS = [
  'profile',
  'skills',
  'experience',
  'projects',
  'education',
  'certificates',
  'badges',
  'contact',
] as const

export type SectionId = (typeof SECTION_IDS)[number]

export type Knowledge = {
  name: string
  fullName: string
  sections: SectionId[]
  artifacts: ArtifactId[]
  anchors: Record<ArtifactId, string[]>
  readSection: (section: SectionId) => string
}

const without = (value: object, keys: string[]) =>
  Object.fromEntries(
    Object.entries(value).filter(([key]) => !keys.includes(key)),
  )

// The model reads what a credential says, not where its files live
const CREDENTIAL_FILES = ['image', 'pdf']

const sectionContent = (
  portfolio: ResolvedPortfolio,
  section: SectionId,
): unknown => {
  switch (section) {
    case 'profile':
      return without(portfolio.profile, ['photo', 'cv'])
    case 'contact':
      // D06: the phone number is never read
      return without(portfolio.contact, ['phone'])
    case 'certificates':
    case 'badges':
      return portfolio[section].map((item) => without(item, CREDENTIAL_FILES))
    default:
      return portfolio[section]
  }
}

const hasContent = (value: unknown): boolean =>
  !Array.isArray(value) || value.length > 0

export const buildKnowledge = (portfolio: ResolvedPortfolio): Knowledge => {
  const sections = SECTION_IDS.filter((section) =>
    hasContent(sectionContent(portfolio, section)),
  )
  return {
    name: portfolio.profile.name,
    fullName: portfolio.profile.fullName,
    sections,
    artifacts: getAvailableArtifacts(portfolio),
    anchors: getArtifactAnchors(portfolio),
    readSection: (section) =>
      JSON.stringify(sectionContent(portfolio, section)),
  }
}

const KNOWLEDGE_BY_LOCALE = new Map<Locale, Knowledge>()

export const getKnowledge = (locale: Locale): Knowledge => {
  const cached = KNOWLEDGE_BY_LOCALE.get(locale)
  if (cached) return cached
  const knowledge = buildKnowledge(getPortfolio(locale))
  KNOWLEDGE_BY_LOCALE.set(locale, knowledge)
  return knowledge
}
