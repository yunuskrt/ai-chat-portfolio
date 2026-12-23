import type { Locale } from '@/i18n/locales'
import { ARTIFACT_IDS, type ArtifactId } from '@/lib/content/schemas'

type FigureSource = {
  projects: readonly unknown[]
  skills: readonly unknown[]
  certificates: readonly unknown[]
  badges: readonly unknown[]
}

export const getFigures = ({
  projects,
  skills,
  certificates,
  badges,
}: FigureSource) => ({
  projects: projects.length,
  skillAreas: skills.length,
  certificates: certificates.length,
  badges: badges.length,
})

export type FigureId = 'projects' | 'skillAreas' | 'certificates' | 'badges'

export type Figure = { id: FigureId; count: number }

const FIGURE_ORDER: readonly FigureId[] = [
  'projects',
  'skillAreas',
  'certificates',
  'badges',
]

export const getSummaryFigures = (source: FigureSource): Figure[] => {
  const figures = getFigures(source)
  return FIGURE_ORDER.map((id) => ({ id, count: figures[id] })).filter(
    (figure) => figure.count > 0,
  )
}

export const CORE_STACK_LIMIT = 3

export type StackRow = {
  area: string
  isPrimary: boolean
  shown: string[]
  hidden: number
}

const primaryFirst = <T extends { primary?: boolean }>(
  groups: readonly T[],
): T[] => [
  ...groups.filter((group) => group.primary),
  ...groups.filter((group) => !group.primary),
]

export const getCoreStack = (
  skills: readonly { area: string; primary?: boolean; items: string[] }[],
  limit: number = CORE_STACK_LIMIT,
): StackRow[] =>
  primaryFirst(skills).map(({ area, primary, items }) => {
    const isPrimary = primary === true
    const shown = isPrimary ? items : items.slice(0, limit)
    return { area, isPrimary, shown, hidden: items.length - shown.length }
  })

export const getSkillRows = (
  skills: readonly { area: string; primary?: boolean; items: string[] }[],
): StackRow[] => getCoreStack(skills, Infinity)

export const sortExperience = <T extends { start: string; end: string | null }>(
  roles: readonly T[],
): T[] =>
  [...roles].sort(
    (a, b) =>
      Number(a.end !== null) - Number(b.end !== null) ||
      b.start.localeCompare(a.start),
  )

const aiFirst = <T extends { ai?: boolean }>(projects: readonly T[]): T[] => [
  ...projects.filter((project) => project.ai),
  ...projects.filter((project) => !project.ai),
]

export const sortProjects = <T extends { featured?: boolean; ai?: boolean }>(
  projects: readonly T[],
): T[] => [
  ...aiFirst(projects.filter((project) => project.featured)),
  ...aiFirst(projects.filter((project) => !project.featured)),
]

export type PairedProject<T> = { project: T; isWide: boolean }

// A card left alone before a wide one or at the end spans the row too
export const pairProjects = <T extends { ai?: boolean }>(
  group: readonly T[],
  hasFeature: boolean,
): PairedProject<T>[] => {
  const feature = hasFeature ? group.findIndex((project) => !project.ai) : -1
  const cards = group.map((project, index) => ({
    project,
    isWide: index === feature,
  }))
  let rowStart = -1
  cards.forEach((card, index) => {
    if (card.isWide) {
      if (rowStart !== -1) cards[rowStart].isWide = true
      rowStart = -1
    } else rowStart = rowStart === -1 ? index : -1
  })
  if (rowStart !== -1) cards[rowStart].isWide = true
  return cards
}

export type LinkKind = 'code' | 'demo'

const CODE_HOSTS = new Set(['github.com', 'www.github.com'])

export const getLinkKind = (url: string): LinkKind =>
  CODE_HOSTS.has(new URL(url).hostname) ? 'code' : 'demo'

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export const formatUrlLabel = (url: string): string => {
  const { hostname, pathname } = new URL(url)
  const host = hostname.replace(/^www\./, '')
  const path = safeDecode(pathname).replace(/\/+$/, '')
  return `${host}${path}`
}

export const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words
  return picked.map((word) => word?.charAt(0).toUpperCase() ?? '').join('')
}

const toUtcDate = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber - 1, 1))
}

const monthFormatter = (locale: Locale) =>
  new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

export const formatMonth = (month: string, locale: Locale): string =>
  monthFormatter(locale).format(toUtcDate(month))

const yearFormatter = (locale: Locale) =>
  new Intl.DateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC' })

export const formatYear = (month: string, locale: Locale): string =>
  yearFormatter(locale).format(toUtcDate(month))

export const formatYearRange = (
  start: string,
  end: string,
  locale: Locale,
): string => yearFormatter(locale).formatRange(toUtcDate(start), toUtcDate(end))

export const formatMonthRange = (
  start: string,
  end: string,
  locale: Locale,
): string =>
  monthFormatter(locale).formatRange(toUtcDate(start), toUtcDate(end))

type CredentialItem = { id: string; date: string }

export type ContentLists = {
  profile: { spokenLanguages: readonly unknown[] }
  skills: readonly unknown[]
  experience: readonly { id: string }[]
  projects: readonly { id: string }[]
  education: readonly unknown[]
  certificates: readonly CredentialItem[]
  badges: readonly CredentialItem[]
}

export const hasCredentials = (content: ContentLists) =>
  content.certificates.length +
    content.badges.length +
    content.education.length +
    content.profile.spokenLanguages.length >
  0

// Show everything order, from theme.md § States
export const EVERYTHING_GROUPS = [
  'summary',
  'skills',
  'projects',
  'experience',
  'credentials',
  'contact',
] as const

export type EverythingGroup = (typeof EVERYTHING_GROUPS)[number]

const isGroupShown = (
  group: EverythingGroup,
  content: ContentLists,
): boolean => {
  switch (group) {
    case 'summary':
    case 'contact':
      return true
    case 'skills':
      return content.skills.length > 0
    case 'projects':
      return content.projects.length > 0
    case 'experience':
      return content.experience.length > 0
    case 'credentials':
      return hasCredentials(content)
  }
}

export const getEverythingGroups = (content: ContentLists): EverythingGroup[] =>
  EVERYTHING_GROUPS.filter((group) => isGroupShown(group, content))

const isAvailable = (id: ArtifactId, content: ContentLists): boolean => {
  switch (id) {
    case 'summary':
    case 'contact':
    case 'everything':
      return true
    case 'projects':
      return content.projects.length > 0
    case 'experience':
      return content.skills.length + content.experience.length > 0
    case 'credentials':
      return hasCredentials(content)
  }
}

export const getAvailableArtifacts = (content: ContentLists): ArtifactId[] =>
  ARTIFACT_IDS.filter((id) => isAvailable(id, content))

// Newest first; Array.prototype.sort is stable, so equal dates keep order
export const sortCredentials = <T extends { date: string }>(
  items: readonly T[],
): T[] => [...items].sort((a, b) => b.date.localeCompare(a.date))

// What the Credentials artifact holds, which decides its labels
export type CredentialsState = 'education' | 'certificates' | 'badges' | 'all'

export const getCredentialsState = (content: {
  certificates: readonly unknown[]
  badges: readonly unknown[]
}): CredentialsState => {
  const hasCertificates = content.certificates.length > 0
  const hasBadges = content.badges.length > 0
  if (hasCertificates && hasBadges) return 'all'
  if (hasCertificates) return 'certificates'
  return hasBadges ? 'badges' : 'education'
}

const CREDENTIALS_KEYS = {
  education: 'credentialsEducation',
  certificates: 'credentials',
  badges: 'credentialsBadges',
  all: 'credentialsAll',
} as const satisfies Record<CredentialsState, string>

type CredentialsKey = (typeof CREDENTIALS_KEYS)[CredentialsState]

// Credentials takes the message key of what it holds; others keep theirs
export const credentialsLabelKey = <T extends string>(
  id: T,
  state: CredentialsState,
): T | CredentialsKey => (id === 'credentials' ? CREDENTIALS_KEYS[state] : id)
