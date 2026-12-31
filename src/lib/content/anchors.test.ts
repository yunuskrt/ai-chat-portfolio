import { describe, expect, test } from 'vitest'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import { LOCALES } from '@/i18n/locales'
import {
  getArtifactAnchors,
  getItemNames,
  isSectionAnchor,
  SECTION_ANCHORS,
} from '@/lib/content/anchors'
import {
  EVERYTHING_GROUPS,
  getEverythingGroups,
  type ContentLists,
} from '@/lib/content/derived'
import { getPortfolio } from '@/lib/content/load'

const FULL: ContentLists = {
  profile: { spokenLanguages: [{}] },
  skills: [{}],
  experience: [{ id: 'acme' }],
  projects: [{ id: 'alpha' }, { id: 'beta' }],
  education: [{}],
  certificates: [{ id: 'cert', date: '2025-01' }],
  badges: [{ id: 'badge', date: '2025-02' }],
}

describe('getArtifactAnchors', () => {
  test('lists every section and content id when nothing is empty', () => {
    expect(getArtifactAnchors(FULL)).toEqual({
      summary: ['hero', 'about', 'stack'],
      projects: ['alpha', 'beta'],
      experience: ['skills', 'experience', 'acme'],
      credentials: [
        'certificates',
        'cert',
        'badges',
        'badge',
        'education',
        'languages',
      ],
      contact: ['contact', 'email', 'cv'],
      everything: [...EVERYTHING_GROUPS],
    })
  })

  test('uses the real project and role ids', () => {
    const portfolio = getPortfolio('en')
    const anchors = getArtifactAnchors(portfolio)
    expect(anchors.projects).toEqual(portfolio.projects.map((p) => p.id))
    expect(anchors.experience).toEqual([
      'skills',
      'experience',
      ...portfolio.experience.map((role) => role.id),
    ])
  })

  test('drops the anchors of empty lists', () => {
    const anchors = getArtifactAnchors({
      ...FULL,
      skills: [],
      certificates: [],
      badges: [],
      profile: { spokenLanguages: [] },
    })
    expect(anchors.summary).toEqual(['hero', 'about'])
    expect(anchors.experience).toEqual(['experience', 'acme'])
    expect(anchors.credentials).toEqual(['education'])
    expect(anchors.everything).not.toContain('skills')
  })

  test('lists credential ids newest first after their section', () => {
    const anchors = getArtifactAnchors({
      ...FULL,
      certificates: [],
      badges: [
        { id: 'older', date: '2024-01' },
        { id: 'newer', date: '2025-06' },
      ],
      education: [],
      profile: { spokenLanguages: [] },
    })
    expect(anchors.credentials).toEqual(['badges', 'newer', 'older'])
  })

  test('drops whole groups from Everything when their lists are empty', () => {
    const anchors = getArtifactAnchors({
      profile: { spokenLanguages: [] },
      skills: [],
      experience: [],
      projects: [],
      education: [],
      certificates: [],
      badges: [],
    })
    expect(anchors.everything).toEqual(['summary', 'contact'])
    expect(anchors.projects).toEqual([])
    expect(anchors.credentials).toEqual([])
  })

  test.each([
    ['nothing empty', {}],
    ['no skills', { skills: [] }],
    ['no projects or roles', { projects: [], experience: [] }],
    [
      'no credentials',
      {
        certificates: [],
        badges: [],
        education: [],
        profile: { spokenLanguages: [] },
      },
    ],
  ] as const)('Everything anchors equal the shown groups: %s', (_, change) => {
    const content = { ...FULL, ...change }
    expect(getArtifactAnchors(content).everything).toEqual(
      getEverythingGroups(content),
    )
  })
})

describe('getItemNames', () => {
  test('names each item by its content, under its own artifact', () => {
    expect(
      getItemNames({
        projects: [{ id: 'alpha', title: 'Alpha' }],
        experience: [{ id: 'acme', company: 'Acme' }],
        certificates: [{ id: 'cert', name: 'Cert' }],
        badges: [{ id: 'badge', name: 'Badge' }],
      }),
    ).toEqual({
      projects: { alpha: 'Alpha' },
      experience: { acme: 'Acme' },
      credentials: { cert: 'Cert', badge: 'Badge' },
    })
  })

  // Otherwise a tag would show a raw id
  test.each(LOCALES)('every citable anchor has a label in %s', (locale) => {
    const portfolio = getPortfolio(locale)
    const names = getItemNames(portfolio)
    const { everything, ...cited } = getArtifactAnchors(portfolio)
    const unnamed = Object.entries(cited).flatMap(([artifact, anchors]) =>
      anchors.filter(
        (anchor) =>
          !names[artifact as keyof typeof cited]?.[anchor] &&
          !isSectionAnchor(anchor),
      ),
    )
    expect(everything.length).toBeGreaterThan(0)
    expect(unnamed).toEqual([])
  })
})

describe('section anchors', () => {
  test.each(Object.entries({ en, tr, fr }))(
    '%s labels exactly the section anchors',
    (_, messages) => {
      expect(Object.keys(messages.chat.anchors).sort()).toEqual(
        [...SECTION_ANCHORS].sort(),
      )
    },
  )
})
