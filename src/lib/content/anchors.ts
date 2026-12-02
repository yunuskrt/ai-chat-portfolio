import { hasCredentials, type ContentLists } from '@/lib/content/derived'
import type { ArtifactId } from '@/lib/content/schemas'

const when = (condition: boolean, ...anchors: string[]) =>
  condition ? anchors : []

// Mirrors the data-anchor values the artifact components render
export const getArtifactAnchors = (
  content: ContentLists,
): Record<ArtifactId, string[]> => {
  const hasSkills = content.skills.length > 0
  const hasRoles = content.experience.length > 0
  const hasProjects = content.projects.length > 0
  return {
    summary: ['hero', 'about', ...when(hasSkills, 'stack')],
    projects: content.projects.map((project) => project.id),
    experience: [
      ...when(hasSkills, 'skills'),
      ...when(hasRoles, 'experience'),
      ...content.experience.map((role) => role.id),
    ],
    credentials: [
      ...when(content.certificates.length > 0, 'certificates'),
      ...when(content.education.length > 0, 'education'),
      ...when(content.profile.spokenLanguages.length > 0, 'languages'),
    ],
    contact: ['contact', 'email', 'cv'],
    everything: [
      'summary',
      ...when(hasSkills, 'skills'),
      ...when(hasProjects, 'projects'),
      ...when(hasRoles, 'experience'),
      ...when(hasCredentials(content), 'credentials'),
      'contact',
    ],
  }
}
