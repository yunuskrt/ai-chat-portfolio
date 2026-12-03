'use client'

import { useEffect } from 'react'
import { useIsApple } from '@/hooks/use-is-apple'
import type { SplitPane } from '@/lib/layout/split'
import { viewShortcut } from '@/lib/layout/view'

// Works from text fields too: ⌘ and Ctrl combinations type no text
export const useViewShortcut = (
  isEnabled: boolean,
  onToggle: (pane: SplitPane) => void,
) => {
  const isApple = useIsApple()

  useEffect(() => {
    if (!isEnabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      const pane = viewShortcut(event, isApple)
      if (!pane) return
      event.preventDefault()
      onToggle(pane)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isEnabled, isApple, onToggle])
}
