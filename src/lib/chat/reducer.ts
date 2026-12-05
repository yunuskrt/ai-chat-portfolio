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

export type AnswerSource =
  | { kind: 'intro' }
  | { kind: 'fallback' }
  | { kind: 'help' }
  | { kind: 'intent'; intentId: string; artifact: ArtifactId }

export type AskSource = Exclude<AnswerSource, { kind: 'intro' }>

export type AnswerPhase = 'steps' | 'streaming' | 'done'

export type UserMessage = { kind: 'user'; id: string; text: string }

export type AssistantMessage = {
  kind: 'assistant'
  id: string
  source: AnswerSource
  phase: AnswerPhase
  stepsDone: number
  visibleWords: number
}

export type Message = UserMessage | AssistantMessage

export type WorkspaceState = {
  messages: Message[]
  canvas: CanvasState
  isBusy: boolean
}

export type WorkspaceAction =
  | { type: 'ask'; text: string; source: AskSource }
  | { type: 'stepDone' }
  | { type: 'streamStart' }
  | { type: 'wordsShown'; count: number }
  | { type: 'answerDone' }
  | { type: 'openTab'; id: ArtifactId }
  | { type: 'activateTab'; tab: ActiveTab }
  | { type: 'closeTab'; id: ArtifactId }
  | { type: 'openSheet'; id: ArtifactId }
  | { type: 'closeSheet' }

const messageId = (index: number) => `m${index}`

export const INITIAL_WORKSPACE: WorkspaceState = {
  messages: [
    {
      kind: 'assistant',
      id: messageId(0),
      source: { kind: 'intro' },
      phase: 'done',
      stepsDone: 0,
      visibleWords: 0,
    },
  ],
  canvas: INITIAL_CANVAS,
  isBusy: false,
}

const runningMessage = (messages: Message[]): AssistantMessage | null => {
  const last = messages.at(-1)
  return last?.kind === 'assistant' && last.phase !== 'done' ? last : null
}

const replaceLast = (messages: Message[], message: Message) => [
  ...messages.slice(0, -1),
  message,
]

const updateRunning = (
  state: WorkspaceState,
  update: (message: AssistantMessage) => AssistantMessage,
): WorkspaceState => {
  const running = runningMessage(state.messages)
  if (running === null) return state
  const next = update(running)
  return next === running
    ? state
    : { ...state, messages: replaceLast(state.messages, next) }
}

const firstPhase = (source: AskSource): AnswerPhase => {
  switch (source.kind) {
    case 'intent':
    case 'help':
      return 'steps'
    case 'fallback':
      return 'streaming'
  }
}

const ask = (
  state: WorkspaceState,
  text: string,
  source: AskSource,
): WorkspaceState => {
  const trimmed = text.trim()
  if (state.isBusy || trimmed === '') return state
  const count = state.messages.length
  return {
    messages: [
      ...state.messages,
      { kind: 'user', id: messageId(count), text: trimmed },
      {
        kind: 'assistant',
        id: messageId(count + 1),
        source,
        phase: firstPhase(source),
        stepsDone: 0,
        visibleWords: 0,
      },
    ],
    canvas:
      source.kind === 'intent'
        ? startGenerating(state.canvas, source.artifact)
        : state.canvas,
    isBusy: true,
  }
}

const finishAnswer = (state: WorkspaceState): WorkspaceState => {
  const running = runningMessage(state.messages)
  if (running === null) return state
  return {
    messages: replaceLast(state.messages, { ...running, phase: 'done' }),
    canvas:
      running.source.kind === 'intent'
        ? finishGenerating(state.canvas)
        : state.canvas,
    isBusy: false,
  }
}

const withCanvas = (
  state: WorkspaceState,
  canvas: CanvasState,
): WorkspaceState => (canvas === state.canvas ? state : { ...state, canvas })

export const workspaceReducer = (
  state: WorkspaceState,
  action: WorkspaceAction,
): WorkspaceState => {
  switch (action.type) {
    case 'ask':
      return ask(state, action.text, action.source)
    case 'stepDone':
      return updateRunning(state, (m) =>
        m.phase === 'steps' ? { ...m, stepsDone: m.stepsDone + 1 } : m,
      )
    case 'streamStart':
      return updateRunning(state, (m) =>
        m.phase === 'steps' ? { ...m, phase: 'streaming' } : m,
      )
    case 'wordsShown':
      return updateRunning(state, (m) =>
        m.phase === 'streaming' && action.count > m.visibleWords
          ? { ...m, visibleWords: action.count }
          : m,
      )
    case 'answerDone':
      return finishAnswer(state)
    case 'openTab':
      return withCanvas(state, openTab(state.canvas, action.id))
    case 'activateTab':
      return withCanvas(state, activateTab(state.canvas, action.tab))
    case 'closeTab':
      return withCanvas(state, closeTab(state.canvas, action.id))
    case 'openSheet':
      return withCanvas(state, openSheet(state.canvas, action.id))
    case 'closeSheet':
      return withCanvas(state, closeSheet(state.canvas))
  }
}
