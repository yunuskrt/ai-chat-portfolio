'use client'

import { useCallback, useRef, useState } from 'react'
import {
  DEFAULT_SPLIT,
  reopen,
  type SplitPane,
  type SplitState,
} from '@/lib/layout/split'

// Lives for the visit only: every visit starts at the default split
export const useSplit = () => {
  const [split, setSplit] = useState<SplitState>(DEFAULT_SPLIT)
  const lastOpen = useRef(DEFAULT_SPLIT.share)

  const commit = useCallback((next: SplitState) => {
    if (next.collapsed === null) lastOpen.current = next.share
    setSplit(next)
  }, [])

  const reopenPane = useCallback(
    (pane: SplitPane) =>
      setSplit((current) => reopen(current, pane, lastOpen.current)),
    [],
  )

  return { split, commit, reopenPane }
}
