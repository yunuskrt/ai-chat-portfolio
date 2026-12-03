'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  DEFAULT_SPLIT,
  reopen,
  type SplitPane,
  type SplitState,
} from '@/lib/layout/split'
import {
  DEFAULT_VIEW,
  collapsedOf,
  viewMotion,
  viewOf,
  type ViewMotion,
  type WorkspaceView,
} from '@/lib/layout/view'
import { durationMs, prefersReducedMotion } from '@/lib/motion'

// Read from the token, so the timer and the CSS transition agree
const viewDuration = () =>
  durationMs(
    getComputedStyle(document.documentElement).getPropertyValue(
      '--duration-view',
    ),
  )

// Every visit and every restart begins chat only at the default width
export const useSplit = () => {
  const [view, setCurrentView] = useState<WorkspaceView>(DEFAULT_VIEW)
  // Read by the stable callbacks, which must not re-create on each view
  const viewRef = useRef<WorkspaceView>(DEFAULT_VIEW)
  const [share, setShare] = useState(DEFAULT_SPLIT.share)
  const [motion, setMotion] = useState<ViewMotion | null>(null)
  const lastOpen = useRef(DEFAULT_SPLIT.share)
  const timer = useRef<number | undefined>(undefined)
  // The view a running hide is heading to, shown on the toggle at once
  const [pendingView, setPendingView] = useState<WorkspaceView | null>(null)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const changeView = useCallback((next: WorkspaceView) => {
    if (next === viewRef.current) return
    viewRef.current = next
    setCurrentView(next)
  }, [])

  const stopMotion = useCallback(() => {
    window.clearTimeout(timer.current)
    setPendingView(null)
    setMotion(null)
  }, [])

  const commit = useCallback(
    (next: SplitState) => {
      stopMotion()
      if (next.collapsed === null) lastOpen.current = next.share
      setShare(next.share)
      changeView(viewOf(next))
    },
    [stopMotion, changeView],
  )

  const reopenPane = useCallback(
    (pane: SplitPane) => {
      // Also cancels a running hide, so the pane stays shown
      stopMotion()
      const collapsed = collapsedOf(viewRef.current)
      const state = { share: lastOpen.current, collapsed }
      const next = reopen(state, pane, lastOpen.current)
      if (next === state) return
      setShare(next.share)
      changeView(viewOf(next))
    },
    [stopMotion, changeView],
  )

  // A toggle eases the panes; a hide collapses once the motion ends
  const setView = useCallback(
    (target: WorkspaceView) => {
      const from = viewRef.current
      // Toggling back during a hide cancels it
      stopMotion()
      if (target === from) return
      const apply = () => {
        if (target === 'both') setShare(lastOpen.current)
        changeView(target)
      }
      const next = prefersReducedMotion() ? null : viewMotion(from, target)
      if (!next) return apply()
      setMotion(next)
      const isHiding = target !== 'both'
      if (isHiding) setPendingView(target)
      else apply()
      timer.current = window.setTimeout(() => {
        if (isHiding) apply()
        setPendingView(null)
        setMotion(null)
      }, viewDuration())
    },
    [stopMotion, changeView],
  )

  const split = useMemo<SplitState>(
    () => ({ share, collapsed: collapsedOf(view) }),
    [share, view],
  )

  return {
    split,
    view: pendingView ?? view,
    motion,
    commit,
    reopenPane,
    setView,
  }
}
