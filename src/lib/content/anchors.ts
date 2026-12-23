import {
  getEverythingGroups,
  sortCredentials,
  type ContentLists,
} from '@/lib/content/derived'
import type { ArtifactId } from '@/lib/content/schemas'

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
