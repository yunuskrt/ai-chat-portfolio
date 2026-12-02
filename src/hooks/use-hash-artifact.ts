'use client'

import { useEffect } from 'react'
import { artifactFromHash } from '@/lib/chat/hash'
import type { ArtifactId } from '@/lib/content/schemas'

// Reads the hash only; the address bar is never rewritten (D08)
export const useHashArtifact = (
  available: readonly ArtifactId[],
  onOpen: (artifact: ArtifactId) => void,
) => {
  useEffect(() => {
    const openFromHash = () => {
      const artifact = artifactFromHash(window.location.hash, available)
      if (artifact) onOpen(artifact)
    }
    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [available, onOpen])
}
