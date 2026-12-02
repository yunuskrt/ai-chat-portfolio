import type { ArtifactId } from '@/lib/content/schemas'

export const artifactFromHash = (
  hash: string,
  available: readonly ArtifactId[],
): ArtifactId | null => {
  const id = hash.replace(/^#/, '').trim().toLowerCase()
  return available.find((artifact) => artifact === id) ?? null
}
