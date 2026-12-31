import {
  getEverythingGroups,
  sortCredentials,
  type ContentLists,
} from '@/lib/content/derived'
import type { ArtifactId } from '@/lib/content/schemas'

// Anchors of a whole section; every other one is a content item's id
export const SECTION_ANCHORS = [
  'hero',
  'about',
  'stack',
  'skills',
  'experience',
  'certificates',
  'badges',
  'education',
  'languages',
  'contact',
  'email',
  'cv',
] as const

export type SectionAnchor = (typeof SECTION_ANCHORS)[number]

export const isSectionAnchor = (anchor: string): anchor is SectionAnchor =>
  SECTION_ANCHORS.some((section) => section === anchor)

export type ItemNames = Partial<Record<ArtifactId, Record<string, string>>>

type NamedContent = {
  projects: readonly { id: string; title: string }[]
  experience: readonly { id: string; company: string }[]
  certificates: readonly { id: string; name: string }[]
  badges: readonly { id: string; name: string }[]
}

// Proper nouns, the same in every language
export const getItemNames = (content: NamedContent): ItemNames => ({
  projects: Object.fromEntries(
    content.projects.map(({ id, title }) => [id, title]),
  ),
  experience: Object.fromEntries(
    content.experience.map(({ id, company }) => [id, company]),
  ),
  credentials: Object.fromEntries(
    [...content.certificates, ...content.badges].map(({ id, name }) => [
      id,
      name,
    ]),
  ),
})

const when = (condition: boolean, ...anchors: string[]) =>
  condition ? anchors : []

// A section's anchor, then one per item, in display order
const withItems = (section: string, items: ContentLists['certificates']) =>
  when(
    items.length > 0,
    section,
    ...sortCredentials(items).map((item) => item.id),
  )

// Mirrors the data-anchor values the artifact components render
export const getArtifactAnchors = (
  content: ContentLists,
): Record<ArtifactId, string[]> => {
  const hasSkills = content.skills.length > 0
  const hasRoles = content.experience.length > 0
  return {
    summary: ['hero', 'about', ...when(hasSkills, 'stack')],
    projects: content.projects.map((project) => project.id),
    experience: [
      ...when(hasSkills, 'skills'),
      ...when(hasRoles, 'experience'),
      ...content.experience.map((role) => role.id),
    ],
    credentials: [
      ...withItems('certificates', content.certificates),
      ...withItems('badges', content.badges),
      ...when(content.education.length > 0, 'education'),
      ...when(content.profile.spokenLanguages.length > 0, 'languages'),
    ],
    contact: ['contact', 'email', 'cv'],
    everything: getEverythingGroups(content),
  }
}
