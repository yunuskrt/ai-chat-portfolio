import { describe, expect, it } from 'vitest'
import {
  LATE_AFTER_MS,
  trackOutcome,
  type OutcomeRecord,
} from '@/lib/agent/outcome'
import type { StreamEvent } from '@/lib/agent/protocol'

const TEXT: StreamEvent = { type: 'text', delta: 'Hello' }
const DONE: StreamEvent = { type: 'done' }
const FAILED: StreamEvent = { type: 'error', reason: 'failed' }

type Timed = { at: number; event?: StreamEvent }

// Plays events at set times; returns the record and what passed through
const play = async (
  timeline: Timed[],
  options: { reason?: string; stopAfter?: number } = {},
) => {
  let time = 0
  const tracker = trackOutcome('en', () => time)
  if (options.reason) tracker.setReason(options.reason)
  async function* source(): AsyncGenerator<StreamEvent> {
    for (const { at, event } of timeline) {
      time = at
      if (event) yield event
    }
  }
  const records: OutcomeRecord[] = []
  const passed: StreamEvent[] = []
  for await (const event of tracker.watch(source(), (r) => records.push(r))) {
    passed.push(event)
    if (passed.length === options.stopAfter) break
  }
  expect(records).toHaveLength(1)
  return { record: records[0], passed }
}

describe('trackOutcome', () => {
  it('records an answer and passes its events through', async () => {
    const { record, passed } = await play([
      { at: 400, event: TEXT },
      { at: 900, event: DONE },
    ])
    expect(passed).toEqual([TEXT, DONE])
    expect(record).toEqual({
      outcome: 'answered',
      reason: null,
      locale: 'en',
      ms: 900,
      firstEventMs: 400,
      rounds: 0,
      inputTokens: 0,
      cachedTokens: 0,
      outputTokens: 0,
    })
  })

  it('records a failure with its reason', async () => {
    const { record } = await play([{ at: 200, event: FAILED }], {
      reason: 'OpenAI 401 invalid_api_key',
    })
    expect(record).toMatchObject({
      outcome: 'failed',
      reason: 'OpenAI 401 invalid_api_key',
    })
  })

  it('records an empty reply as a failure', async () => {
    const blank: StreamEvent = { type: 'text', delta: ' \n' }
    const { record } = await play([
      { at: 100, event: blank },
      { at: 200, event: DONE },
    ])
    expect(record).toMatchObject({ outcome: 'failed', reason: 'empty reply' })
  })

  it('records a visitor who leaves during the answer', async () => {
    const { record } = await play(
      [
        { at: 100, event: TEXT },
        { at: 200, event: DONE },
      ],
      { stopAfter: 1 },
    )
    expect(record).toMatchObject({ outcome: 'left', reason: null })
  })

  it('keeps an answer complete when the page closes right after it', async () => {
    const { record } = await play(
      [
        { at: 100, event: TEXT },
        { at: 200, event: DONE },
      ],
      { stopAfter: 2 },
    )
    expect(record.outcome).toBe('answered')
  })

  it('records silence as late, not as a visitor who left', async () => {
    const early = await play([{ at: LATE_AFTER_MS - 1 }])
    expect(early.record.outcome).toBe('left')
    const late = await play([{ at: LATE_AFTER_MS }])
    expect(late.record).toMatchObject({
      outcome: 'late',
      reason: 'no first event',
      firstEventMs: null,
    })
  })

  it('records an answer or error that starts too late as late', async () => {
    const answer = await play([
      { at: LATE_AFTER_MS, event: TEXT },
      { at: LATE_AFTER_MS + 100, event: DONE },
    ])
    expect(answer.record.outcome).toBe('late')
    const error = await play([{ at: LATE_AFTER_MS + 5000, event: FAILED }])
    expect(error.record.outcome).toBe('late')
  })

  it('does not call a long answer late when it started in time', async () => {
    const { record } = await play([
      { at: 500, event: TEXT },
      { at: LATE_AFTER_MS + 5000, event: DONE },
    ])
    expect(record.outcome).toBe('answered')
  })

  it('adds up the tokens of every round', () => {
    const tracker = trackOutcome('tr', () => 0)
    tracker.addUsage({ inputTokens: 100, cachedTokens: 0, outputTokens: 20 })
    tracker.addUsage({ inputTokens: 300, cachedTokens: 80, outputTokens: 30 })
    expect(tracker.refuse('failed', 'x')).toMatchObject({
      rounds: 2,
      inputTokens: 400,
      cachedTokens: 80,
      outputTokens: 50,
    })
  })

  it('adds the cause to a refusal when there is one', () => {
    const tracker = trackOutcome('fr', () => 0)
    expect(tracker.refuse('limited', 'day').reason).toBe('day')
    tracker.setReason('UpstashError')
    expect(tracker.refuse('limited', 'store').reason).toBe(
      'store: UpstashError',
    )
  })
})
