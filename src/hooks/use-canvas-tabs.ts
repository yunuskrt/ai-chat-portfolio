'use client'

import { useCallback, useMemo, useState } from 'react'
import {
  INITIAL_CANVAS,
  activateTab,
  closeTab,
  finishGenerating,
  openTab,
  startGenerating,
  type ActiveTab,
  type CanvasState,
} from '@/lib/chat/tabs'
import type { ArtifactId } from '@/lib/content/schemas'

export type CanvasActions = {
  open: (id: ArtifactId) => void
  activate: (tab: ActiveTab) => void
  close: (id: ArtifactId) => void
  startGenerating: (id: ArtifactId) => void
  finishGenerating: () => void
}

export const useCanvasTabs = (initial: CanvasState = INITIAL_CANVAS) => {
  const [state, setState] = useState(initial)

  const open = useCallback(
    (id: ArtifactId) => setState((s) => openTab(s, id)),
    [],
  )
  const activate = useCallback(
    (tab: ActiveTab) => setState((s) => activateTab(s, tab)),
    [],
  )
  const close = useCallback(
    (id: ArtifactId) => setState((s) => closeTab(s, id)),
    [],
  )
  const start = useCallback(
    (id: ArtifactId) => setState((s) => startGenerating(s, id)),
    [],
  )
  const finish = useCallback(() => setState((s) => finishGenerating(s)), [])

  const actions = useMemo<CanvasActions>(
    () => ({
      open,
      activate,
      close,
      startGenerating: start,
      finishGenerating: finish,
    }),
    [open, activate, close, start, finish],
  )

  return [state, actions] as const
}
