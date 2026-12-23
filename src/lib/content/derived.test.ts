import { afterEach, describe, expect, test, vi } from 'vitest'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import { LOCALES } from '@/i18n/locales'
import {
  CORE_STACK_LIMIT,
  credentialsLabelKey,
  EVERYTHING_GROUPS,
  formatMonth,
  formatMonthRange,
  formatUrlLabel,
  formatYear,
  formatYearRange,
  getAvailableArtifacts,
  getCoreStack,
  getCredentialsState,
  getEverythingGroups,
  getFigures,
  getInitials,
  getLinkKind,
  getSkillRows,
  getSummaryFigures,
  pairProjects,
  sortCredentials,
  sortExperience,
  sortProjects,
} from '@/lib/content/derived'
import { getPortfolio } from '@/lib/content/load'

describe('getFigures', () => {
  test('counts projects, skill areas, certificates and badges', () => {
    const figures = getFigures({
      projects: [{}, {}, {}],
      skills: [{}, {}],
      certificates: [],
      badges: [{}],
    })
    expect(figures).toEqual({
      projects: 3,
      skillAreas: 2,
      certificates: 0,
      badges: 1,
    })
  })
})

describe('getSummaryFigures', () => {
  test('lists projects, skill areas and certificates in order', () => {
    const figures = getSummaryFigures({
      projects: [{}, {}, {}],
      skills: [{}, {}],
      certificates: [{ id: 'cert', date: '2025-01' }],
      badges: [],
    })
    expect(figures).toEqual([
      { id: 'projects', count: 3 },
      { id: 'skillAreas', count: 2 },
      { id: 'certificates', count: 1 },
    ])
  })

  test('drops a figure whose count is zero', () => {
    const figures = getSummaryFigures({
      projects: [{}],
      skills: [{}, {}],
      certificates: [],
      badges: [],
    })
    expect(figures.map((figure) => figure.id)).toEqual([
      'projects',
      'skillAreas',
    ])
  })

  test('lists badges after certificates', () => {
    const figures = getSummaryFigures({
      projects: [],
      skills: [],
      certificates: [{}],
      badges: [{}, {}],
    })
    expect(figures).toEqual([
      { id: 'certificates', count: 1 },
      { id: 'badges', count: 2 },
    ])
  })

  test('returns nothing when every count is zero', () => {
    expect(
      getSummaryFigures({
        projects: [],
        skills: [],
        certificates: [],
        badges: [],
      }),
    ).toEqual([])
  })
})

describe('getCoreStack', () => {
  const skills = [
    { area: 'Front-end', items: ['React', 'Next.js', 'Vue.js', 'CSS', 'HTML'] },
    { area: 'AI', primary: true, items: ['RAG', 'Evals', 'Agents', 'SDKs'] },
    { area: 'Mobile', items: ['Flutter', 'React Native'] },
  ]

  test('puts the primary group first and shows all of its items', () => {
    const [first] = getCoreStack(skills)
    expect(first).toEqual({
      area: 'AI',
      isPrimary: true,
      shown: ['RAG', 'Evals', 'Agents', 'SDKs'],
      hidden: 0,
    })
  })

  test('caps other groups at the limit and counts the rest', () => {
    const frontEnd = getCoreStack(skills)[1]
    expect(frontEnd).toEqual({
      area: 'Front-end',
      isPrimary: false,
      shown: ['React', 'Next.js', 'Vue.js'],
      hidden: 2,
    })
    expect(CORE_STACK_LIMIT).toBe(3)
  })

  test('shows every item of a group shorter than the limit', () => {
    const mobile = getCoreStack(skills)[2]
    expect(mobile.shown).toEqual(['Flutter', 'React Native'])
    expect(mobile.hidden).toBe(0)
  })

  test('takes a custom limit', () => {
    const frontEnd = getCoreStack(skills, 1)[1]
    expect(frontEnd.shown).toEqual(['React'])
    expect(frontEnd.hidden).toBe(4)
  })

  test('keeps file order when no group is primary', () => {
    const rows = getCoreStack([
      { area: 'Mobile', items: ['Flutter'] },
      { area: 'Back-end', items: ['Node.js'] },
    ])
    expect(rows.map((row) => [row.area, row.isPrimary])).toEqual([
      ['Mobile', false],
      ['Back-end', false],
    ])
  })
})

describe('getSkillRows', () => {
  const skills = [
    { area: 'Front-end', items: ['React', 'Next.js', 'Vue.js', 'CSS', 'HTML'] },
    { area: 'AI', primary: true, items: ['RAG', 'Evals'] },
  ]

  test('puts the primary group first and hides nothing', () => {
    expect(getSkillRows(skills)).toEqual([
      { area: 'AI', isPrimary: true, shown: ['RAG', 'Evals'], hidden: 0 },
      {
        area: 'Front-end',
        isPrimary: false,
        shown: ['React', 'Next.js', 'Vue.js', 'CSS', 'HTML'],
        hidden: 0,
      },
    ])
  })
})

describe('sortExperience', () => {
  const roles = [
    { id: 'old', start: '2020-01', end: '2021-01' },
    { id: 'recent', start: '2023-09', end: '2024-05' },
    { id: 'current', start: '2022-06', end: null },
    { id: 'same-a', start: '2021-03', end: '2021-06' },
    { id: 'same-b', start: '2021-03', end: '2021-09' },
  ]

  test('puts current roles first, then the newest start', () => {
    expect(sortExperience(roles).map((role) => role.id)).toEqual([
      'current',
      'recent',
      'same-a',
      'same-b',
      'old',
    ])
  })

  test('orders several current roles by the newest start', () => {
    const current = [
      { id: 'earlier', start: '2022-01', end: null },
      { id: 'past', start: '2025-01', end: '2025-06' },
      { id: 'later', start: '2024-03', end: null },
    ]
    expect(sortExperience(current).map((role) => role.id)).toEqual([
      'later',
      'earlier',
      'past',
    ])
  })

  test('keeps file order for roles that start in the same month', () => {
    const swapped = [roles[4], roles[3]]
    expect(sortExperience(swapped).map((role) => role.id)).toEqual([
      'same-b',
      'same-a',
    ])
  })

  test('does not mutate its input', () => {
    const before = structuredClone(roles)
    sortExperience(roles)
    expect(roles).toEqual(before)
  })
})

describe('formatUrlLabel', () => {
  test.each([
    [
      'https://www.linkedin.com/in/yunus-kerestecio%C4%9Flu-8b6570249/',
      'linkedin.com/in/yunus-kerestecioğlu-8b6570249',
    ],
    ['https://github.com/yunuskrt', 'github.com/yunuskrt'],
    ['https://leetcode.com/u/ykerestecioglu/', 'leetcode.com/u/ykerestecioglu'],
    ['https://example.com', 'example.com'],
    ['https://example.com/', 'example.com'],
    ['http://www.example.com/a/b//', 'example.com/a/b'],
  ])('%s → %s', (url, label) => {
    expect(formatUrlLabel(url)).toBe(label)
  })

  test('keeps a malformed escape as it is instead of throwing', () => {
    expect(formatUrlLabel('https://example.com/a%E0%A4b')).toBe(
      'example.com/a%E0%A4b',
    )
  })

  test('formats every contact link in the real content', () => {
    for (const { url } of getPortfolio('en').contact.links) {
      expect(formatUrlLabel(url)).not.toMatch(/^https?:|%[0-9A-F]{2}|\/$/i)
    }
  })

  test('keeps a www that is not at the start', () => {
    expect(formatUrlLabel('https://docs.www.example.com/x')).toBe(
      'docs.www.example.com/x',
    )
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

  test('puts AI projects first inside each group', () => {
    const mixed = [
      { id: 'a' },
      { id: 'b', featured: true },
      { id: 'c', ai: true },
      { id: 'd', featured: true, ai: true },
      { id: 'e', featured: true },
      { id: 'f', ai: true },
    ]
    expect(sortProjects(mixed).map((project) => project.id)).toEqual([
      'd',
      'b',
      'e',
      'c',
      'f',
      'a',
    ])
  })
})

describe('getLinkKind', () => {
  test.each([
    ['https://github.com/yunuskrt/LineupApp', 'code'],
    ['https://www.github.com/yunuskrt', 'code'],
    ['https://watchlist-picker-lime.vercel.app', 'demo'],
    ['https://www.globaldiplomacy.net/', 'demo'],
    ['https://github.io.example/page', 'demo'],
  ] as const)('%s → %s', (url, kind) => {
    expect(getLinkKind(url)).toBe(kind)
  })
})

describe('formatYear', () => {
  test.each(LOCALES)('shows the year of a month in %s', (locale) => {
    expect(formatYear('2025-09', locale)).toBe('2025')
  })
})

describe('formatYearRange', () => {
  test.each(LOCALES)('shows one year for a range inside it in %s', (locale) => {
    expect(formatYearRange('2024-05', '2024-10', locale)).toBe('2024')
  })

  test.each(LOCALES)('shows the year of a single month in %s', (locale) => {
    expect(formatYearRange('2025-03', '2025-03', locale)).toBe('2025')
  })

  test.each(LOCALES)('shows both years across years in %s', (locale) => {
    const range = formatYearRange('2023-04', '2024-05', locale)
    expect(range).toMatch(/^2023\s*[–-]\s*2024$/)
  })

  test('keeps the year in a far time zone', () => {
    vi.stubEnv('TZ', 'Pacific/Honolulu')
    expect(formatYearRange('2024-01', '2024-01', 'en')).toBe('2024')
    vi.unstubAllEnvs()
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

describe('EVERYTHING_GROUPS', () => {
  const MESSAGES = { en, tr, fr }

  test('follows the Show everything order from theme.md', () => {
    expect(EVERYTHING_GROUPS).toEqual([
      'summary',
      'skills',
      'projects',
      'experience',
      'credentials',
      'contact',
    ])
  })

  test.each(LOCALES)('gives every group a nav label in %s', (locale) => {
    const nav: Record<string, string> =
      MESSAGES[locale].artifacts.everything.nav
    const missing = EVERYTHING_GROUPS.filter((group) => !nav[group]?.trim())
    expect(missing).toEqual([])
  })
})

describe('getEverythingGroups', () => {
  const full = {
    profile: { spokenLanguages: [{}] },
    skills: [{}],
    experience: [{ id: 'acme' }],
    projects: [{ id: 'alpha' }],
    education: [{}],
    certificates: [{ id: 'cert', date: '2025-01' }],
    badges: [],
  }

  test('shows every group in order when nothing is empty', () => {
    expect(getEverythingGroups(full)).toEqual([...EVERYTHING_GROUPS])
  })

  test.each([
    ['skills', { skills: [] }],
    ['projects', { projects: [] }],
    ['experience', { experience: [] }],
  ] as const)('drops %s when its list is empty', (group, change) => {
    expect(getEverythingGroups({ ...full, ...change })).toEqual(
      EVERYTHING_GROUPS.filter((other) => other !== group),
    )
  })

  test('keeps credentials while any of its three lists has items', () => {
    const groups = getEverythingGroups({
      ...full,
      certificates: [],
      badges: [],
      education: [],
    })
    expect(groups).toContain('credentials')
  })

  test('keeps credentials with badges only', () => {
    const groups = getEverythingGroups({
      ...full,
      certificates: [],
      badges: [{ id: 'badge', date: '2025-01' }],
      education: [],
      profile: { spokenLanguages: [] },
    })
    expect(groups).toContain('credentials')
  })

  test('drops credentials when certificates, education and languages are empty', () => {
    const groups = getEverythingGroups({
      ...full,
      certificates: [],
      badges: [],
      education: [],
      profile: { spokenLanguages: [] },
    })
    expect(groups).not.toContain('credentials')
  })

  test('always keeps summary and contact', () => {
    expect(
      getEverythingGroups({
        profile: { spokenLanguages: [] },
        skills: [],
        experience: [],
        projects: [],
        education: [],
        certificates: [],
        badges: [],
      }),
    ).toEqual(['summary', 'contact'])
  })
})

describe('getAvailableArtifacts', () => {
  const full = {
    profile: { spokenLanguages: [{}] },
    skills: [{}],
    experience: [{ id: 'acme' }],
    projects: [{ id: 'alpha' }],
    education: [{}],
    certificates: [{ id: 'cert', date: '2025-01' }],
    badges: [],
  }
  const empty = {
    profile: { spokenLanguages: [] },
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certificates: [],
    badges: [],
  }

  test('lists every artifact for the real content, in order', () => {
    expect(getAvailableArtifacts(getPortfolio('en'))).toEqual([
      'summary',
      'projects',
      'experience',
      'credentials',
      'contact',
      'everything',
    ])
  })

  test('keeps summary, contact and everything with no content at all', () => {
    expect(getAvailableArtifacts(empty)).toEqual([
      'summary',
      'contact',
      'everything',
    ])
  })

  test('hides projects without projects', () => {
    expect(getAvailableArtifacts({ ...full, projects: [] })).not.toContain(
      'projects',
    )
  })

  test('keeps experience while skills or roles remain', () => {
    expect(getAvailableArtifacts({ ...full, skills: [] })).toContain(
      'experience',
    )
    expect(getAvailableArtifacts({ ...full, experience: [] })).toContain(
      'experience',
    )
    expect(
      getAvailableArtifacts({ ...full, skills: [], experience: [] }),
    ).not.toContain('experience')
  })

  test('keeps credentials while any of its lists remains', () => {
    const noCredentials = {
      ...full,
      certificates: [],
      badges: [],
      education: [],
      profile: { spokenLanguages: [] },
    }
    expect(getAvailableArtifacts(noCredentials)).not.toContain('credentials')
    expect(
      getAvailableArtifacts({
        ...noCredentials,
        certificates: [{ id: 'cert', date: '2025-01' }],
      }),
    ).toContain('credentials')
    expect(
      getAvailableArtifacts({
        ...noCredentials,
        badges: [{ id: 'badge', date: '2025-01' }],
      }),
    ).toContain('credentials')
    expect(
      getAvailableArtifacts({
        ...noCredentials,
        profile: { spokenLanguages: [{}] },
      }),
    ).toContain('credentials')
  })
})

describe('sortCredentials', () => {
  test('puts the newest first and keeps the order of equal dates', () => {
    const items = [
      { id: 'old', date: '2023-05' },
      { id: 'first', date: '2025-01' },
      { id: 'second', date: '2025-01' },
      { id: 'mid', date: '2024-09' },
    ]
    expect(sortCredentials(items).map((item) => item.id)).toEqual([
      'first',
      'second',
      'mid',
      'old',
    ])
    expect(items[0].id).toBe('old')
  })
})

describe('pairProjects', () => {
  type Item = { id: string; ai?: boolean }
  const ai = (id: string): Item => ({ id, ai: true })
  const plain = (id: string): Item => ({ id })
  const wide = (group: Item[], hasFeature: boolean) =>
    pairProjects(group, hasFeature)
      .filter((card) => card.isWide)
      .map((card) => card.project.id)

  test('keeps the order and pairs the AI projects first', () => {
    const group = [ai('a'), ai('b'), plain('c'), plain('d'), plain('e')]
    const cards = pairProjects(group, true)
    expect(cards.map((card) => card.project.id)).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
    ])
    expect(wide(group, true)).toEqual(['c'])
  })

  test('spans the first non-AI project when there are no AI ones', () => {
    expect(wide([plain('a'), plain('b'), plain('c')], true)).toEqual(['a'])
  })

  test('spans an AI project left alone before the feature', () => {
    expect(wide([ai('a'), plain('b'), plain('c'), plain('d')], true)).toEqual([
      'a',
      'b',
    ])
  })

  test('spans an odd card left at the end', () => {
    expect(
      wide([plain('a'), plain('b'), plain('c'), plain('d')], true),
    ).toEqual(['a', 'd'])
    expect(wide([plain('a'), plain('b'), plain('c')], false)).toEqual(['c'])
  })

  test('only pairs without a feature', () => {
    expect(wide([plain('a'), plain('b')], false)).toEqual([])
    expect(wide([ai('a'), ai('b'), ai('c')], true)).toEqual(['c'])
  })

  // Every run of half cards between wide ones must pair up exactly
  const leavesNoHole = (cards: { isWide: boolean }[]) => {
    let halves = 0
    for (const card of cards) {
      if (card.isWide && halves % 2 === 1) return false
      halves = card.isWide ? 0 : halves + 1
    }
    return halves % 2 === 0
  }

  test('never leaves a hole for any mix of up to 7 cards', () => {
    for (let size = 0; size <= 7; size++) {
      for (let mask = 0; mask < 2 ** size; mask++) {
        const group = Array.from({ length: size }, (_, index) =>
          mask & (1 << index) ? ai(`${index}`) : plain(`${index}`),
        )
        for (const hasFeature of [true, false]) {
          const cards = pairProjects(group, hasFeature)
          expect(cards.map((card) => card.project)).toEqual(group)
          expect(leavesNoHole(cards)).toBe(true)
          const first = group.findIndex((item) => !item.ai)
          if (hasFeature && first !== -1) expect(cards[first].isWide).toBe(true)
        }
      }
    }
  })

  test('lays out the real projects in every locale with no hole', () => {
    for (const locale of LOCALES) {
      const sorted = sortProjects(getPortfolio(locale).projects)
      const featured = sorted.filter((project) => project.featured)
      const others = sorted.filter((project) => !project.featured)
      expect(leavesNoHole(pairProjects(featured, true))).toBe(true)
      expect(leavesNoHole(pairProjects(others, false))).toBe(true)
    }
  })

  test('handles empty and single groups', () => {
    expect(pairProjects([], true)).toEqual([])
    expect(wide([plain('a')], false)).toEqual(['a'])
    expect(wide([plain('a')], true)).toEqual(['a'])
  })
})

describe('getCredentialsState', () => {
  const item = { id: 'item', date: '2025-01' }

  test.each([
    { label: 'neither', certificates: [], badges: [], state: 'education' },
    {
      label: 'a certificate',
      certificates: [item],
      badges: [],
      state: 'certificates',
    },
    { label: 'a badge', certificates: [], badges: [item], state: 'badges' },
    { label: 'both', certificates: [item], badges: [item], state: 'all' },
  ] as const)('with $label holds $state', ({ certificates, badges, state }) => {
    expect(getCredentialsState({ certificates, badges })).toBe(state)
  })
})

describe('credentialsLabelKey', () => {
  test.each([
    ['education', 'credentialsEducation'],
    ['certificates', 'credentials'],
    ['badges', 'credentialsBadges'],
    ['all', 'credentialsAll'],
  ] as const)('maps %s to %s for credentials', (state, key) => {
    expect(credentialsLabelKey('credentials', state)).toBe(key)
  })

  test('leaves every other id as it is', () => {
    expect(credentialsLabelKey('projects', 'education')).toBe('projects')
    expect(credentialsLabelKey('projects', 'all')).toBe('projects')
  })

  test.each(LOCALES)(
    'has a title and a nav label for every state in %s',
    (locale) => {
      const MESSAGES = { en, tr, fr }
      const { workspace, artifacts } = MESSAGES[locale]
      const states = ['education', 'certificates', 'badges', 'all'] as const
      states.forEach((state) => {
        const key = credentialsLabelKey('credentials', state)
        expect(workspace.artifacts[key], `${key}`).toBeTruthy()
        expect(artifacts.everything.nav[key], `${key}`).toBeTruthy()
      })
    },
  )
})
