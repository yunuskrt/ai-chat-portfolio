import type { ArtifactId } from '@/lib/content/schemas'

export const ARTIFACT_FILES: Record<ArtifactId, string> = {
  summary: 'summary.tsx',
  projects: 'projects.tsx',
  experience: 'experience.tsx',
  credentials: 'credentials.tsx',
  contact: 'contact.tsx',
  everything: 'everything.tsx',
}

// Downloads the CV without a chat answer, so no intent may claim it
export const CV_COMMAND = '/cv'

// The intro answer's card, and the tab open on load
export const INTRO_ARTIFACT: ArtifactId = 'summary'
