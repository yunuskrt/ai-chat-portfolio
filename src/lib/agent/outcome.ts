import type { Locale } from '@/i18n/locales'
import type { StreamEvent } from '@/lib/agent/protocol'
import { MODEL_FIRST_EVENT_MS } from '@/lib/chat/timing'

// The browser's timer starts before ours: count silence as late sooner
export const LATE_MARGIN_MS = 2000
export const LATE_AFTER_MS = MODEL_FIRST_EVENT_MS - LATE_MARGIN_MS

export const REASON_LATE = 'no first event'
export const REASON_EMPTY = 'empty reply'
export const REASON_UNKNOWN = 'unknown error'

export type Outcome = 'answered' | 'failed' | 'late' | 'limited' | 'left'

export type TokenUsage = {
  inputTokens: number
  cachedTokens: number
  outputTokens: number
}

export type OutcomeRecord = TokenUsage & {
  outcome: Outcome
  reason: string | null
  locale: Locale
  ms: number
  firstEventMs: number | null
  rounds: number
}

export type OutcomeTracker = {
  addUsage: (usage: TokenUsage) => void
  setReason: (reason: string) => void
  refuse: (outcome: 'failed' | 'limited', reason: string) => OutcomeRecord
  watch: (
    events: AsyncGenerator<StreamEvent>,
    onEnd: (record: OutcomeRecord) => void,
  ) => AsyncGenerator<StreamEvent>
}

type Ending = {
  end: 'done' | 'error' | null
  hasText: boolean
  ms: number
  firstEventMs: number | null
  reason: string | null
}

export const resolveOutcome = ({
  end,
  hasText,
  ms,
  firstEventMs,
  reason,
}: Ending): Pick<OutcomeRecord, 'outcome' | 'reason'> => {
  if ((firstEventMs ?? ms) >= LATE_AFTER_MS) {
    return { outcome: 'late', reason: REASON_LATE }
  }
  if (end === null) return { outcome: 'left', reason: null }
  if (end === 'error') {
    return { outcome: 'failed', reason: reason ?? REASON_UNKNOWN }
  }
  return hasText
    ? { outcome: 'answered', reason: null }
    : { outcome: 'failed', reason: REASON_EMPTY }
}

// Follows one question; no text of the question or answer is kept
export const trackOutcome = (
  locale: Locale,
  now: () => number = () => performance.now(),
): OutcomeTracker => {
  const started = now()
  const elapsed = () => Math.round(now() - started)
  const usage: TokenUsage = { inputTokens: 0, cachedTokens: 0, outputTokens: 0 }
  let rounds = 0
  let reason: string | null = null

  return {
    addUsage: (round) => {
      rounds += 1
      usage.inputTokens += round.inputTokens
      usage.cachedTokens += round.cachedTokens
      usage.outputTokens += round.outputTokens
    },
    setReason: (value) => {
      reason = value
    },
    refuse: (outcome, why) => ({
      outcome,
      reason: reason ? `${why}: ${reason}` : why,
      locale,
      ms: elapsed(),
      firstEventMs: null,
      rounds,
      ...usage,
    }),
    async *watch(events, onEnd) {
      let end: Ending['end'] = null
      let hasText = false
      let firstEventMs: number | null = null
      try {
        for await (const event of events) {
          firstEventMs ??= elapsed()
          if (event.type === 'text') hasText ||= event.delta.trim() !== ''
          if (event.type === 'done' || event.type === 'error') end = event.type
          yield event
        }
      } finally {
        const ms = elapsed()
        onEnd({
          ...resolveOutcome({ end, hasText, ms, firstEventMs, reason }),
          locale,
          ms,
          firstEventMs,
          rounds,
          ...usage,
        })
      }
    },
  }
}
