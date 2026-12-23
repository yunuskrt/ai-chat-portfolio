import { describe, expect, test } from 'vitest'
import {
  applyVariant,
  deriveCitations,
  deriveKeywords,
  meetsCondition,
  type ChatContent,
} from '@/lib/content/chat-derive'
import type { IntentCitation } from '@/lib/content/schemas'

const role = (id: string, start: string, end: string | null = null) => ({
  id,
  company: id.toUpperCase(),
  start,
  end,
})

const content = (changes: Partial<ChatContent> = {}): ChatContent => ({
  profile: { spokenLanguages: [] },
  skills: [],
  experience: [],
  projects: [],
  education: [],
  certificates: [],
  badges: [],
  ...changes,
})

const anchors = (citation: IntentCitation, source: ChatContent) =>
  deriveCitations([citation], source).map(({ anchor }) => anchor)

const FEATURED = { artifact: 'projects', derive: 'featured' } as const
const AI = { artifact: 'projects', derive: 'ai' } as const
const LATEST = { artifact: 'experience', derive: 'latest-role' } as const

describe('meetsCondition', () => {
  test('ai-projects holds once one project is AI', () => {
    expect(meetsCondition('ai-projects', content())).toBe(false)
    const projects = [{ id: 'a' }, { id: 'b', ai: true }]
    expect(meetsCondition('ai-projects', content({ projects }))).toBe(true)
  })

  test('certificates holds once one certificate exists', () => {
    expect(meetsCondition('certificates', content())).toBe(false)
    const certificates = [{ id: 'cert', date: '2025-01' }]
    expect(meetsCondition('certificates', content({ certificates }))).toBe(true)
  })

  test('badges holds once one badge exists, apart from certificates', () => {
    const certificates = [{ id: 'cert', date: '2025-01' }]
    expect(meetsCondition('badges', content({ certificates }))).toBe(false)
    const badges = [{ id: 'badge', date: '2025-01' }]
    expect(meetsCondition('badges', content({ badges }))).toBe(true)
    expect(meetsCondition('certificates', content({ badges }))).toBe(false)
  })
})

describe('deriveCitations', () => {
  test('keeps fixed anchors as they are, in order', () => {
    const fixed = { artifact: 'contact', anchor: 'email' } as const
    const source = content({ projects: [{ id: 'a', featured: true }] })
    expect(deriveCitations([fixed, FEATURED], source)).toEqual([
      fixed,
      { artifact: 'projects', anchor: 'a' },
    ])
  })

  test('featured cites up to three featured projects, AI first', () => {
    const projects = [
      { id: 'plain' },
      { id: 'one', featured: true },
      { id: 'two', featured: true, ai: true },
      { id: 'three', featured: true },
      { id: 'four', featured: true },
    ]
    expect(anchors(FEATURED, content({ projects }))).toEqual([
      'two',
      'one',
      'three',
    ])
  })

  test('featured falls back to the first projects when none is featured', () => {
    const projects = [{ id: 'a' }, { id: 'b', ai: true }, { id: 'c' }]
    expect(anchors(FEATURED, content({ projects }))).toEqual(['b', 'a', 'c'])
  })

  test('featured cites fewer when there are fewer projects', () => {
    const projects = [{ id: 'only', featured: true }]
    expect(anchors(FEATURED, content({ projects }))).toEqual(['only'])
    expect(anchors(FEATURED, content())).toEqual([])
  })

  test('ai cites only AI projects, featured first', () => {
    const projects = [
      { id: 'plain', featured: true },
      { id: 'side', ai: true },
      { id: 'lead', ai: true, featured: true },
    ]
    expect(anchors(AI, content({ projects }))).toEqual(['lead', 'side'])
    expect(anchors(AI, content({ projects: [{ id: 'plain' }] }))).toEqual([])
  })

  test('latest-role cites the current role, else the newest', () => {
    const experience = [
      role('old', '2020-01', '2021-01'),
      role('now', '2023-01'),
    ]
    expect(anchors(LATEST, content({ experience }))).toEqual(['now'])
    const past = [
      role('old', '2020-01', '2021-01'),
      role('newer', '2022-01', '2023-01'),
    ]
    expect(anchors(LATEST, content({ experience: past }))).toEqual(['newer'])
    expect(anchors(LATEST, content())).toEqual([])
  })
})

const EDUCATION: IntentCitation[] = [
  { artifact: 'credentials', anchor: 'education' },
]

describe('applyVariant', () => {
  const base = {
    chipLabel: { en: 'base', tr: 'taban', fr: 'base fr' },
    reply: { en: 'base reply', tr: 'taban yanıt', fr: 'réponse' },
    citations: EDUCATION,
  }
  const variant = {
    when: 'certificates' as const,
    reply: { en: 'variant reply', tr: 'değişken yanıt', fr: 'variante' },
  }

  test('keeps the intent while no condition holds', () => {
    const intent = { ...base, variants: [variant] }
    expect(applyVariant(intent, content())).toBe(intent)
  })

  test('overrides only the fields the first holding variant sets', () => {
    const later = { ...variant, reply: base.chipLabel }
    const intent = { ...base, variants: [variant, later] }
    const applied = applyVariant(
      intent,
      content({ certificates: [{ id: 'cert', date: '2025-01' }] }),
    )
    expect(applied.reply).toEqual(variant.reply)
    expect(applied.chipLabel).toEqual(base.chipLabel)
    expect(applied.citations).toEqual(base.citations)
  })

  test('applies a slash command and steps the variant sets', () => {
    const steps = [{ tool: 'read', arg: 'certificates.json' }]
    const shown = { ...variant, slash: '/certs', steps }
    const intent = {
      ...base,
      slash: undefined as string | undefined,
      steps: [{ tool: 'read', arg: 'education.json' }],
      variants: [shown],
    }
    expect(applyVariant(intent, content()).slash).toBeUndefined()
    const applied = applyVariant(
      intent,
      content({ certificates: [{ id: 'cert', date: '2025-01' }] }),
    )
    expect(applied.slash).toBe('/certs')
    expect(applied.steps).toEqual(steps)
  })

  test('skips variants whose condition fails', () => {
    const ai = { when: 'ai-projects' as const, reply: base.chipLabel }
    const intent = { ...base, variants: [ai, variant] }
    const applied = applyVariant(
      intent,
      content({ certificates: [{ id: 'cert', date: '2025-01' }] }),
    )
    expect(applied.reply).toEqual(variant.reply)
  })
})

describe('deriveKeywords', () => {
  test('lists each company once, lowercased', () => {
    const experience = [
      role('acme', '2020-01', '2021-01'),
      role('acme', '2022-01'),
      { ...role('dx', '2019-01', '2019-06'), company: 'SabanciDX' },
    ]
    expect(deriveKeywords('companies', content({ experience }))).toEqual([
      'acme',
      'sabancidx',
    ])
  })

  test('derives nothing without a source', () => {
    const experience = [role('acme', '2020-01')]
    expect(deriveKeywords(undefined, content({ experience }))).toEqual([])
  })
})
