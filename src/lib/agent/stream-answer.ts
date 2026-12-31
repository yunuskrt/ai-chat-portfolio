import { streamChat } from '@/lib/agent/client'
import type { ChatRequest, StreamEvent } from '@/lib/agent/protocol'
import type { WorkspaceAction } from '@/lib/chat/reducer'
import { MODEL_FIRST_EVENT_MS } from '@/lib/chat/timing'

export type ModelOutcome = 'done' | 'failed' | 'aborted'

type Stream = (
  request: ChatRequest,
  signal: AbortSignal,
) => AsyncIterable<StreamEvent>

// Streams one model answer into actions; never throws
export const streamAnswer = async (
  body: ChatRequest,
  controller: AbortController,
  dispatch: (action: WorkspaceAction) => void,
  stream: Stream = streamChat,
): Promise<ModelOutcome> => {
  const started = performance.now()
  let stepStarted = started
  let hasText = false
  let isLate = false
  const firstEvent = setTimeout(() => {
    isLate = true
    controller.abort()
  }, MODEL_FIRST_EVENT_MS)
  try {
    for await (const event of stream(body, controller.signal)) {
      clearTimeout(firstEvent)
      const now = performance.now()
      switch (event.type) {
        case 'step':
          stepStarted = now
          dispatch({
            type: 'modelStep',
            step: { tool: event.tool, arg: event.arg },
          })
          break
        case 'stepDone':
          dispatch({
            type: 'modelStepDone',
            durationMs: Math.round(now - stepStarted),
            elapsedMs: Math.round(now - started),
          })
          break
        case 'artifact':
          dispatch({
            type: 'modelArtifact',
            artifact: event.artifact,
            citations: event.citations,
            focus: event.focus,
          })
          break
        case 'text':
          if (event.delta === '') break
          hasText ||= event.delta.trim() !== ''
          dispatch({ type: 'modelText', delta: event.delta })
          break
        case 'done':
          // An empty reply would leave a blank answer
          if (!hasText) return 'failed'
          dispatch({ type: 'answerDone' })
          return 'done'
        case 'error':
          return 'failed'
      }
    }
    return 'failed'
  } catch {
    return controller.signal.aborted && !isLate ? 'aborted' : 'failed'
  } finally {
    clearTimeout(firstEvent)
  }
}
