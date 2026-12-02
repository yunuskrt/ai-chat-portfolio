import { describe, expect, test } from 'vitest'
import portfolioData from '@/content/portfolio.json'
import { artifactFromHash } from '@/lib/chat/hash'
import { getAvailableArtifacts } from '@/lib/content/derived'
import { ARTIFACT_IDS, portfolioSchema } from '@/lib/content/schemas'

const ALL = ARTIFACT_IDS

describe('artifactFromHash', () => {
  test('returns the artifact a hash names', () => {
    expect(artifactFromHash('#projects', ALL)).toBe('projects')
    expect(artifactFromHash('#everything', ALL)).toBe('everything')
  })

  test('accepts a missing #, uppercase and whitespace', () => {
    expect(artifactFromHash('contact', ALL)).toBe('contact')
    expect(artifactFromHash('#Projects', ALL)).toBe('projects')
    expect(artifactFromHash('# experience ', ALL)).toBe('experience')
  })

  test('returns null for an empty hash', () => {
    expect(artifactFromHash('', ALL)).toBeNull()
    expect(artifactFromHash('#', ALL)).toBeNull()
  })

  test('returns null for an unknown id', () => {
    expect(artifactFromHash('#nope', ALL)).toBeNull()
    expect(artifactFromHash('#projects.tsx', ALL)).toBeNull()
    expect(artifactFromHash('#lineup', ALL)).toBeNull()
  })

  test('ignores an empty section', () => {
    const portfolio = portfolioSchema.parse(portfolioData)
    const available = getAvailableArtifacts({
      ...portfolio,
      certificates: [],
      education: [],
      profile: { ...portfolio.profile, spokenLanguages: [] },
    })
    expect(artifactFromHash('#credentials', available)).toBeNull()
    expect(artifactFromHash('#projects', available)).toBe('projects')
  })
})
