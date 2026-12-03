'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  DEFAULT_SPLIT,
  reopen,
  type SplitPane,
  type SplitState,
} from '@/lib/layout/split'
import {
  DEFAULT_VIEW,
  VIEW_ATTRIBUTE,
  VIEW_STORAGE_KEY,
  collapsedOf,
  parseView,
  viewMotion,
  viewOf,
  type ViewMotion,
  type WorkspaceView,
} from '@/lib/layout/view'
import { durationMs, prefersReducedMotion } from '@/lib/motion'

const listeners = new Set<() => void>()
let current: WorkspaceView | null = null

const readStored = (): WorkspaceView => {
  try {
    return parseView(localStorage.getItem(VIEW_STORAGE_KEY))
  } catch {
    return DEFAULT_VIEW
  }
}

const getSnapshot = (): WorkspaceView => {
  current ??= readStored()
  return current
}

const getServerSnapshot = (): WorkspaceView => DEFAULT_VIEW

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const storeView = (view: WorkspaceView) => {
  if (view === getSnapshot()) return
  current = view
  try {
    if (view === DEFAULT_VIEW) localStorage.removeItem(VIEW_STORAGE_KEY)
    else localStorage.setItem(VIEW_STORAGE_KEY, view)
  } catch {
    // storage refused: the view still applies for this session
  }
  listeners.forEach((listener) => listener())
}

const noSubscribe = () => () => {}

// Read from the token, so the timer and the CSS transition agree
const viewDuration = () =>
  durationMs(
    getComputedStyle(document.documentElement).getPropertyValue(
      '--duration-view',
    ),
  )

// The view lasts between visits; the width starts at the default each time
export const useSplit = () => {
  const view = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const isHydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  )
  const [share, setShare] = useState(DEFAULT_SPLIT.share)
  const [motion, setMotion] = useState<ViewMotion | null>(null)
  const lastOpen = useRef(DEFAULT_SPLIT.share)
  const timer = useRef<number | undefined>(undefined)
  // The view a running hide is heading to, shown on the toggle at once
  const [pendingView, setPendingView] = useState<WorkspaceView | null>(null)

  // The pre-paint attribute holds the layout only until React renders it
  useLayoutEffect(() => {
    if (isHydrated) document.documentElement.removeAttribute(VIEW_ATTRIBUTE)
  }, [isHydrated])

  useEffect(() => () => window.clearTimeout(timer.current), [])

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
      storeView(viewOf(next))
    },
    [stopMotion],
  )

  const reopenPane = useCallback(
    (pane: SplitPane) => {
      // Also cancels a running hide, so the pane stays shown
      stopMotion()
      const collapsed = collapsedOf(getSnapshot())
      const state = { share: lastOpen.current, collapsed }
      const next = reopen(state, pane, lastOpen.current)
      if (next === state) return
      setShare(next.share)
      storeView(viewOf(next))
    },
    [stopMotion],
  )

  // A toggle eases the panes; a hide collapses once the motion ends
  const setView = useCallback(
    (target: WorkspaceView) => {
      const from = getSnapshot()
      // Toggling back during a hide cancels it
      stopMotion()
      if (target === from) return
      const apply = () => {
        if (target === 'both') setShare(lastOpen.current)
        storeView(target)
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
    [stopMotion],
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
