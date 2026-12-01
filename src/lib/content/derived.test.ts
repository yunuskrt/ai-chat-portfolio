import { afterEach, describe, expect, test, vi } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import {
  formatMonth,
  formatMonthRange,
  getFigures,
  getInitials,
  getSkillAreas,
  sortProjects,
} from '@/lib/content/derived'

describe('getFigures', () => {
  test('counts projects, skill areas and certificates', () => {
    const figures = getFigures({
      projects: [{}, {}, {}],
      skills: [{}, {}],
      certificates: [],
    })
    expect(figures).toEqual({ projects: 3, skillAreas: 2, certificates: 0 })
  })
})

describe('getSkillAreas', () => {
  test('lists the primary area first, then file order', () => {
    const skills = [
      { area: 'Front-end' },
      { area: 'AI', primary: true },
      { area: 'Mobile', primary: false },
    ]
    expect(getSkillAreas(skills)).toEqual(['AI', 'Front-end', 'Mobile'])
  })

  test('keeps file order when no area is primary', () => {
    const skills = [{ area: 'Mobile' }, { area: 'Back-end' }]
    expect(getSkillAreas(skills)).toEqual(['Mobile', 'Back-end'])
  })
})

describe('getInitials', () => {
  test.each([
    ['Yunus Kerestecioglu', 'YK'],
    ['Yunus Tan Kerestecioglu', 'YK'],
    ['  ada   lovelace ', 'AL'],
    ['Plato', 'P'],
    ['İlkay Şahin', 'İŞ'],
    ['çağla öz', 'ÇÖ'],
    ['', ''],
  ])('%s → %s', (name, initials) => {
    expect(getInitials(name)).toBe(initials)
  })
})

describe('sortProjects', () => {
  const projects = [
    { id: 'a' },
    { id: 'b', featured: true },
    { id: 'c', featured: false },
    { id: 'd', featured: true },
  ]

  test('puts featured projects first and keeps file order in each group', () => {
    expect(sortProjects(projects).map((project) => project.id)).toEqual([
      'b',
      'd',
      'a',
      'c',
    ])
  })

  test('does not mutate its input', () => {
    const before = structuredClone(projects)
    sortProjects(projects)
    expect(projects).toEqual(before)
  })
})

describe('formatMonth', () => {
  test.each([
    ['en', '2024-12', 'Dec 2024'],
    ['en', '2024-01', 'Jan 2024'],
    ['tr', '2024-12', 'Ara 2024'],
    ['tr', '2024-01', 'Oca 2024'],
    ['fr', '2024-12', 'déc. 2024'],
    ['fr', '2024-01', 'janv. 2024'],
  ] as const)('formats %s %s as %s', (locale, month, label) => {
    expect(formatMonth(month, locale)).toBe(label)
  })
})

describe('formatMonth time zones', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test.each(['Pacific/Honolulu', 'Pacific/Kiritimati', 'Europe/Istanbul'])(
    'keeps the month in %s',
    (timeZone) => {
      vi.stubEnv('TZ', timeZone)
      expect(formatMonth('2024-01', 'en')).toBe('Jan 2024')
      expect(formatMonthRange('2023-12', '2024-01', 'en')).toContain('Dec 2023')
    },
  )
})

describe('formatMonthRange', () => {
  test.each(LOCALES)('shows both months across years in %s', (locale) => {
    const range = formatMonthRange('2023-09', '2024-05', locale)
    expect(range).toContain(formatMonth('2023-09', locale))
    expect(range).toContain(formatMonth('2024-05', locale))
  })

  test.each(LOCALES)('collapses a same-month range in %s', (locale) => {
    expect(formatMonthRange('2025-07', '2025-07', locale)).toBe(
      formatMonth('2025-07', locale),
    )
  })
})
