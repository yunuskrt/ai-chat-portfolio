import {
  sortExperience,
  sortProjects,
  type ContentLists,
} from '@/lib/content/derived'
import type {
  AnchorCitation,
  ContentCondition,
  Intent,
  IntentCitation,
} from '@/lib/content/schemas'

export const MAX_DERIVED_CITATIONS = 3

export type ChatContent = Omit<ContentLists, 'experience' | 'projects'> & {
  experience: readonly {
    id: string
    company: string
    start: string
    end: string | null
  }[]
  projects: readonly { id: string; featured?: boolean; ai?: boolean }[]
}

export const meetsCondition = (
  condition: ContentCondition,
  content: ChatContent,
): boolean => {
  switch (condition) {
    case 'ai-projects':
      return content.projects.some((project) => project.ai)
    case 'certificates':
      return content.certificates.length > 0
    case 'badges':
      return content.badges.length > 0
  }
}

const projectAnchors = (
  content: ChatContent,
  pick: (project: ChatContent['projects'][number]) => boolean,
) =>
  sortProjects(content.projects)
    .filter(pick)
    .slice(0, MAX_DERIVED_CITATIONS)
    .map(({ id }) => id)

const featuredAnchors = (content: ChatContent) => {
  const featured = projectAnchors(content, (project) =>
    Boolean(project.featured),
  )
  return featured.length > 0 ? featured : projectAnchors(content, () => true)
}

const deriveCitation = (
  citation: IntentCitation,
  content: ChatContent,
): AnchorCitation[] => {
  if ('anchor' in citation) return [citation]
  const { artifact } = citation
  switch (citation.derive) {
    case 'featured':
      return featuredAnchors(content).map((anchor) => ({ artifact, anchor }))
    case 'ai':
      return projectAnchors(content, (project) => Boolean(project.ai)).map(
        (anchor) => ({ artifact, anchor }),
      )
    case 'latest-role':
      return sortExperience(content.experience)
        .slice(0, 1)
        .map(({ id }) => ({ artifact, anchor: id }))
  }
}

export const deriveCitations = (
  citations: readonly IntentCitation[],
  content: ChatContent,
): AnchorCitation[] =>
  citations.flatMap((citation) => deriveCitation(citation, content))

type VariantTarget = Pick<
  Intent,
  'variants' | 'chipLabel' | 'slash' | 'reply' | 'citations'
> & { steps?: Intent['steps'] }

// The first variant whose condition holds overrides the fields it sets
export const applyVariant = <T extends VariantTarget>(
  intent: T,
  content: ChatContent,
): T => {
  const variant = intent.variants?.find(({ when }) =>
    meetsCondition(when, content),
  )
  if (!variant) return intent
  const { chipLabel, slash, steps, reply, citations } = variant
  return {
    ...intent,
    ...(chipLabel && { chipLabel }),
    ...(slash && { slash }),
    ...(steps && { steps }),
    ...(reply && { reply }),
    ...(citations && { citations }),
  }
}

export const deriveKeywords = (
  source: Intent['keywordsFrom'],
  content: ChatContent,
): string[] => {
  switch (source) {
    case 'companies':
      return [
        ...new Set(
          content.experience.map(({ company }) =>
            company.toLocaleLowerCase('en'),
          ),
        ),
      ]
    case undefined:
      return []
  }
}
