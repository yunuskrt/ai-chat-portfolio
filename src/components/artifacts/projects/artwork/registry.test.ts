import { describe, expect, test } from 'vitest'
import { PROJECT_ARTWORK } from '@/components/artifacts/projects/artwork/registry'
import { getPortfolio } from '@/lib/content/load'

describe('PROJECT_ARTWORK', () => {
  const projectIds = getPortfolio('en').projects.map((project) => project.id)

  test('every drawing belongs to a real project', () => {
    const unknown = Object.keys(PROJECT_ARTWORK).filter(
      (id) => !projectIds.includes(id),
    )
    expect(unknown).toEqual([])
  })

  test('every featured project has a drawing', () => {
    const featured = getPortfolio('en').projects.filter(
      (project) => project.featured,
    )
    const missing = featured
      .map((project) => project.id)
      .filter((id) => !PROJECT_ARTWORK[id])
    expect(missing).toEqual([])
  })
})
