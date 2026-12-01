import type { Locale } from '@/i18n/locales'

type FigureSource = {
  projects: readonly unknown[]
  skills: readonly unknown[]
  certificates: readonly unknown[]
}

export const getFigures = ({
  projects,
  skills,
  certificates,
}: FigureSource) => ({
  projects: projects.length,
  skillAreas: skills.length,
  certificates: certificates.length,
})

export const sortProjects = <T extends { featured?: boolean }>(
  projects: readonly T[],
): T[] => [
  ...projects.filter((project) => project.featured),
  ...projects.filter((project) => !project.featured),
]

export const getSkillAreas = (
  skills: readonly { area: string; primary?: boolean }[],
): string[] =>
  [
    ...skills.filter((group) => group.primary),
    ...skills.filter((group) => !group.primary),
  ].map((group) => group.area)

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

export const formatMonthRange = (
  start: string,
  end: string,
  locale: Locale,
): string =>
  monthFormatter(locale).formatRange(toUtcDate(start), toUtcDate(end))
