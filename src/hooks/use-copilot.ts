'use client'

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { useLocale } from 'next-intl'
import type { ChatRequest } from '@/lib/agent/protocol'
import { streamAnswer } from '@/lib/agent/stream-answer'
import type { AnswerScript } from '@/lib/chat/answers'
import {
  planFallback,
  type AskRequest,
  type SubmitScript,
} from '@/lib/chat/ask'
import { buildHistory } from '@/lib/chat/history'
import {
  INITIAL_WORKSPACE,
  workspaceReducer,
  type PrewrittenSource,
} from '@/lib/chat/reducer'
import type { ActiveTab } from '@/lib/chat/tabs'
import { buildSchedule, finalActions } from '@/lib/chat/timing'
import type { ArtifactId } from '@/lib/content/schemas'
import { prefersReducedMotion } from '@/lib/motion'

export type CanvasActions = {
  open: (id: ArtifactId) => void
  activate: (tab: ActiveTab) => void
  close: (id: ArtifactId) => void
  openSheet: (id: ArtifactId) => void
  closeSheet: () => void
}

export type CopilotActions = CanvasActions & {
  ask: (request: AskRequest) => void
  askModel: (text: string) => void
}

export type CopilotScript = SubmitScript & AnswerScript

type ModelRequest = {
  controller: AbortController
  fallback: PrewrittenSource
}

export const useCopilot = (chat: CopilotScript) => {
  const locale = useLocale()
  const [state, dispatch] = useReducer(workspaceReducer, INITIAL_WORKSPACE)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const request = useRef<ModelRequest | null>(null)
  const isBusy = useRef(state.isBusy)
  const messages = useRef(state.messages)

  useEffect(() => {
    isBusy.current = state.isBusy
    messages.current = state.messages
  }, [state.isBusy, state.messages])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const abortModel = useCallback(() => {
    request.current?.controller.abort()
    request.current = null
  }, [])

  // A hidden page keeps its state, so Back must find a finished answer
  const settle = useCallback(() => {
    const source = request.current?.fallback
    clearTimers()
    abortModel()
    if (source) dispatch({ type: 'modelFailed', source })
    dispatch({ type: 'answerDone' })
  }, [clearTimers, abortModel])

  useEffect(() => settle, [settle])

  const play = useCallback(({ source, stepCount, wordCount }: AskRequest) => {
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
  }, [])

  const ask = useCallback(
    (asked: AskRequest) => {
      if (isBusy.current || asked.text.trim() === '') return
      isBusy.current = true
      clearTimers()
      dispatch({ type: 'ask', text: asked.text, source: asked.source })
      play(asked)
    },
    [clearTimers, play],
  )

  const askModel = useCallback(
    (text: string) => {
      const question = text.trim()
      if (isBusy.current || question === '') return
      isBusy.current = true
      clearTimers()
      abortModel()
      const body: ChatRequest = {
        locale,
        messages: buildHistory(messages.current, chat, question),
      }
      const fallback = planFallback(question, chat, locale)
      const controller = new AbortController()
      request.current = { controller, fallback: fallback.source }
      dispatch({ type: 'ask', text: question, source: { kind: 'model' } })
      void streamAnswer(body, controller, dispatch).then((outcome) => {
        // A settled answer must not start again
        if (request.current?.controller !== controller) return
        request.current = null
        if (outcome !== 'failed') return
        controller.abort()
        dispatch({ type: 'modelFailed', source: fallback.source })
        play(fallback)
      })
    },
    [chat, locale, clearTimers, abortModel, play],
  )

  const actions = useMemo<CopilotActions>(
    () => ({
      ask,
      askModel,
      open: (id) => dispatch({ type: 'openTab', id }),
      activate: (tab) => dispatch({ type: 'activateTab', tab }),
      close: (id) => dispatch({ type: 'closeTab', id }),
      openSheet: (id) => dispatch({ type: 'openSheet', id }),
      closeSheet: () => dispatch({ type: 'closeSheet' }),
    }),
    [ask, askModel],
  )

  return [state, actions] as const
}
