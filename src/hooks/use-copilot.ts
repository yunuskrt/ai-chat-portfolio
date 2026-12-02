'use client'

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import {
  INITIAL_WORKSPACE,
  workspaceReducer,
  type AskSource,
} from '@/lib/chat/reducer'
import type { ActiveTab } from '@/lib/chat/tabs'
import { buildSchedule, finalActions } from '@/lib/chat/timing'
import type { ArtifactId } from '@/lib/content/schemas'
import { prefersReducedMotion } from '@/lib/motion'

export type AskRequest = {
  text: string
  source: AskSource
  stepCount: number
  wordCount: number
}

export type CanvasActions = {
  open: (id: ArtifactId) => void
  activate: (tab: ActiveTab) => void
  close: (id: ArtifactId) => void
  openSheet: (id: ArtifactId) => void
  closeSheet: () => void
}

export type CopilotActions = CanvasActions & {
  ask: (request: AskRequest) => void
}

export const useCopilot = () => {
  const [state, dispatch] = useReducer(workspaceReducer, INITIAL_WORKSPACE)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const isBusy = useRef(state.isBusy)

  useEffect(() => {
    isBusy.current = state.isBusy
  }, [state.isBusy])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const ask = useCallback(
    ({ text, source, stepCount, wordCount }: AskRequest) => {
      if (isBusy.current || text.trim() === '') return
      isBusy.current = true
      clearTimers()
      dispatch({ type: 'ask', text, source })
      const schedule = buildSchedule({
        stepCount,
        wordCount,
        isFallback: source.kind === 'fallback',
      })
      if (prefersReducedMotion()) {
        finalActions(schedule).forEach(dispatch)
        // the batch ends idle, so the busy effect never sees a change
        isBusy.current = false
        return
      }
      timers.current = schedule.map(({ at, action }) =>
        setTimeout(() => dispatch(action), at),
      )
    },
    [clearTimers],
  )

  const actions = useMemo<CopilotActions>(
    () => ({
      ask,
      open: (id) => dispatch({ type: 'openTab', id }),
      activate: (tab) => dispatch({ type: 'activateTab', tab }),
      close: (id) => dispatch({ type: 'closeTab', id }),
      openSheet: (id) => dispatch({ type: 'openSheet', id }),
      closeSheet: () => dispatch({ type: 'closeSheet' }),
    }),
    [ask],
  )

  return [state, actions] as const
}
