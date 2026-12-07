import type { WorkspaceAction } from '@/lib/chat/reducer'

export const STEP_DWELL_MIN_MS = 250
export const STEP_DWELL_MAX_MS = 500
export const WORD_INTERVAL_MS = 28
export const REPLY_MAX_MS = 1600
export const FALLBACK_DELAY_MS = 300
// A model answer with no first event by then becomes the matcher's answer
export const MODEL_FIRST_EVENT_MS = 15_000

// Fixed cycle inside the dwell range, so schedules stay deterministic
const STEP_DWELL_CYCLE_MS = [320, 450, 270, 390, 500, 250]

const MAX_WORD_TICKS = Math.floor(REPLY_MAX_MS / WORD_INTERVAL_MS) + 1

export type ScheduledAction = { at: number; action: WorkspaceAction }

export type ScheduleInput = {
  stepCount: number
  wordCount: number
  isFallback: boolean
}

export const countWords = (text: string) => {
  const trimmed = text.trim()
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length
}

const stepDwell = (index: number) =>
  STEP_DWELL_CYCLE_MS[index % STEP_DWELL_CYCLE_MS.length]

const wordTicks = (start: number, wordCount: number): ScheduledAction[] => {
  const perTick = Math.ceil(wordCount / MAX_WORD_TICKS)
  const ticks = wordCount === 0 ? 0 : Math.ceil(wordCount / perTick)
  return Array.from({ length: ticks }, (_, i) => ({
    at: start + i * WORD_INTERVAL_MS,
    action: {
      type: 'wordsShown',
      count: Math.min(wordCount, (i + 1) * perTick),
    },
  }))
}

export const stepDurations = (stepCount: number): number[] =>
  Array.from({ length: stepCount }, (_, i) => stepDwell(i))

export const stepsTotalMs = (stepCount: number) =>
  stepDurations(stepCount).reduce((sum, ms) => sum + ms, 0)

const stepTicks = (stepCount: number): ScheduledAction[] => {
  let at = 0
  return stepDurations(stepCount).map((dwell) => {
    at += dwell
    return { at, action: { type: 'stepDone' } }
  })
}

// Runs a whole schedule at once, for reduced motion
export const finalActions = (schedule: ScheduledAction[]) =>
  schedule.map(({ action }) => action)

export const buildSchedule = ({
  stepCount,
  wordCount,
  isFallback,
}: ScheduleInput): ScheduledAction[] => {
  const steps = isFallback ? [] : stepTicks(stepCount)
  const streamAt = isFallback ? FALLBACK_DELAY_MS : (steps.at(-1)?.at ?? 0)
  const words = wordTicks(streamAt, wordCount)
  const doneAt = words.at(-1)?.at ?? streamAt
  const start: ScheduledAction[] = isFallback
    ? []
    : [{ at: streamAt, action: { type: 'streamStart' } }]
  return [
    ...steps,
    ...start,
    ...words,
    { at: doneAt, action: { type: 'answerDone' } },
  ]
}
