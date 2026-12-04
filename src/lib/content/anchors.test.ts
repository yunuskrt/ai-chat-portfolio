import { describe, expect, test } from 'vitest'
import { getArtifactAnchors } from '@/lib/content/anchors'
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
  certificates: [{}],
}

describe('getArtifactAnchors', () => {
  test('lists every section and content id when nothing is empty', () => {
    expect(getArtifactAnchors(FULL)).toEqual({
      summary: ['hero', 'about', 'stack'],
      projects: ['alpha', 'beta'],
      experience: ['skills', 'experience', 'acme'],
      credentials: ['certificates', 'education', 'languages'],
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
      profile: { spokenLanguages: [] },
    })
    expect(anchors.summary).toEqual(['hero', 'about'])
    expect(anchors.experience).toEqual(['experience', 'acme'])
    expect(anchors.credentials).toEqual(['education'])
    expect(anchors.everything).not.toContain('skills')
  })

  test('drops whole groups from Everything when their lists are empty', () => {
    const anchors = getArtifactAnchors({
      profile: { spokenLanguages: [] },
      skills: [],
      experience: [],
      projects: [],
      education: [],
      certificates: [],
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
      { certificates: [], education: [], profile: { spokenLanguages: [] } },
    ],
  ] as const)('Everything anchors equal the shown groups: %s', (_, change) => {
    const content = { ...FULL, ...change }
    expect(getArtifactAnchors(content).everything).toEqual(
      getEverythingGroups(content),
    )
  })
})
