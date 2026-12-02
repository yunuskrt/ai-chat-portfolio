'use client'

import { useCallback } from 'react'
import type { CanvasActions } from '@/hooks/use-copilot'
import { SPLIT_QUERY } from '@/hooks/use-is-split'
import type { ArtifactId } from '@/lib/content/schemas'

// Desktop opens a canvas tab, mobile the sheet; read at click time
export const useOpenArtifact = ({
  open,
  openSheet,
}: Pick<CanvasActions, 'open' | 'openSheet'>) =>
  useCallback(
    (artifact: ArtifactId) =>
      window.matchMedia(SPLIT_QUERY).matches
        ? open(artifact)
        : openSheet(artifact),
    [open, openSheet],
  )
