'use client'

import { useCallback, useMemo, useState } from 'react'
import {
  INITIAL_CANVAS,
  activateTab,
  closeSheet,
  closeTab,
  finishGenerating,
  openSheet,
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
  openSheet: (id: ArtifactId) => void
  closeSheet: () => void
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
  const showSheet = useCallback(
    (id: ArtifactId) => setState((s) => openSheet(s, id)),
    [],
  )
  const hideSheet = useCallback(() => setState((s) => closeSheet(s)), [])

  const actions = useMemo<CanvasActions>(
    () => ({
      open,
      activate,
      close,
      startGenerating: start,
      finishGenerating: finish,
      openSheet: showSheet,
      closeSheet: hideSheet,
    }),
    [open, activate, close, start, finish, showSheet, hideSheet],
  )

  return [state, actions] as const
}
