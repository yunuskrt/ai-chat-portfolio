import type { Citation } from '@/lib/agent/protocol'
import type { Step } from '@/lib/chat/steps'
import {
  INITIAL_CANVAS,
  activateTab,
  cancelGenerating,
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
  | { kind: 'model' }

export type AskSource = Exclude<AnswerSource, { kind: 'intro' }>

export type PrewrittenSource = Exclude<AskSource, { kind: 'model' }>

// What a model answer has received so far; durations are measured
export type GeneratedAnswer = {
  steps: Step[]
  durations: number[]
  workMs: number
  reply: string
  artifact: ArtifactId | null
  citations: Citation[]
  // The one item the answer is about, an anchor in its artifact
  focus: string | null
}

export type AnswerPhase = 'steps' | 'streaming' | 'done'

export type UserMessage = { kind: 'user'; id: string; text: string }

export type AssistantMessage = {
  kind: 'assistant'
  id: string
  source: AnswerSource
  phase: AnswerPhase
  stepsDone: number
  visibleWords: number
  // Model answers only
  generated?: GeneratedAnswer
  // Set when a failed model answer became this prewritten one
  notice?: boolean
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
  | { type: 'modelStep'; step: Step }
  | { type: 'modelStepDone'; durationMs: number; elapsedMs: number }
  | {
      type: 'modelArtifact'
      artifact: ArtifactId
      citations: Citation[]
      focus: string | null
    }
  | { type: 'modelText'; delta: string }
  | { type: 'modelFailed'; source: PrewrittenSource }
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

export const EMPTY_GENERATED: GeneratedAnswer = {
  steps: [],
  durations: [],
  workMs: 0,
  reply: '',
  artifact: null,
  citations: [],
  focus: null,
}

const firstPhase = (source: AskSource): AnswerPhase => {
  switch (source.kind) {
    case 'intent':
    case 'help':
    case 'model':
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
        ...(source.kind === 'model' && { generated: EMPTY_GENERATED }),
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
    canvas: finishGenerating(state.canvas),
    isBusy: false,
  }
}

type ModelUpdate = (
  generated: GeneratedAnswer,
  message: AssistantMessage,
) => Partial<AssistantMessage> | null

// Steps may arrive after text, so no model action rewinds the phase
const updateModel = (
  state: WorkspaceState,
  update: ModelUpdate,
): WorkspaceState =>
  updateRunning(state, (m) => {
    if (m.source.kind !== 'model' || !m.generated) return m
    const change = update(m.generated, m)
    return change ? { ...m, ...change } : m
  })

const showArtifact = (
  state: WorkspaceState,
  {
    artifact,
    citations,
    focus,
  }: Extract<WorkspaceAction, { type: 'modelArtifact' }>,
): WorkspaceState => {
  const next = updateModel(state, (generated) => ({
    generated: { ...generated, artifact, citations, focus },
  }))
  return next === state
    ? state
    : { ...next, canvas: startGenerating(next.canvas, artifact) }
}

// The running model answer becomes the matcher's answer, from the start
const failModel = (
  state: WorkspaceState,
  source: PrewrittenSource,
): WorkspaceState => {
  const running = runningMessage(state.messages)
  if (running?.source.kind !== 'model') return state
  const canvas = cancelGenerating(state.canvas)
  return {
    ...state,
    messages: replaceLast(state.messages, {
      kind: 'assistant',
      id: running.id,
      source,
      phase: firstPhase(source),
      stepsDone: 0,
      visibleWords: 0,
      notice: true,
    }),
    canvas:
      source.kind === 'intent'
        ? startGenerating(canvas, source.artifact)
        : canvas,
  }
}

const modelReducer = (
  state: WorkspaceState,
  action: Extract<WorkspaceAction, { type: `model${string}` }>,
): WorkspaceState => {
  switch (action.type) {
    case 'modelStep':
      return updateModel(state, (generated) => ({
        generated: { ...generated, steps: [...generated.steps, action.step] },
      }))
    case 'modelStepDone':
      return updateModel(state, (generated, m) =>
        m.stepsDone < generated.steps.length
          ? {
              stepsDone: m.stepsDone + 1,
              generated: {
                ...generated,
                durations: [...generated.durations, action.durationMs],
                workMs: action.elapsedMs,
              },
            }
          : null,
      )
    case 'modelArtifact':
      return showArtifact(state, action)
    case 'modelText':
      return updateModel(state, (generated) => ({
        phase: 'streaming',
        generated: { ...generated, reply: generated.reply + action.delta },
      }))
    case 'modelFailed':
      return failModel(state, action.source)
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
    case 'modelStep':
    case 'modelStepDone':
    case 'modelArtifact':
    case 'modelText':
    case 'modelFailed':
      return modelReducer(state, action)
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
