import { afterEach, describe, expect, test, vi } from 'vitest'
import type { ChatRequest, StreamEvent } from '@/lib/agent/protocol'
import { streamAnswer } from '@/lib/agent/stream-answer'
import type { WorkspaceAction } from '@/lib/chat/reducer'
import { MODEL_FIRST_EVENT_MS } from '@/lib/chat/timing'

const BODY: ChatRequest = {
  locale: 'en',
  messages: [{ role: 'user', content: 'What did you build?' }],
}

const eventsOf = (events: StreamEvent[], failAfter = false) =>
  async function* () {
    for (const event of events) yield event
    if (failAfter) throw new Error('network')
  }

const play = async (stream: ReturnType<typeof eventsOf>) => {
  const actions: WorkspaceAction[] = []
  const controller = new AbortController()
  const outcome = await streamAnswer(
    BODY,
    controller,
    (action) => actions.push(action),
    stream,
  )
  return { outcome, actions, types: actions.map(({ type }) => type) }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('streamAnswer', () => {
  test('turns a full answer into actions and ends done', async () => {
    const { outcome, actions, types } = await play(
      eventsOf([
        { type: 'step', tool: 'read', arg: 'projects.json' },
        { type: 'stepDone' },
        {
          type: 'artifact',
          artifact: 'projects',
          citations: [{ artifact: 'projects', anchor: 'lineup' }],
          focus: 'lineup',
        },
        { type: 'text', delta: 'I built ' },
        { type: 'text', delta: 'two apps.' },
        { type: 'done' },
      ]),
    )
    expect(outcome).toBe('done')
    expect(types).toEqual([
      'modelStep',
      'modelStepDone',
      'modelArtifact',
      'modelText',
      'modelText',
      'answerDone',
    ])
    expect(actions[0]).toEqual({
      type: 'modelStep',
      step: { tool: 'read', arg: 'projects.json' },
    })
    expect(actions[2]).toEqual({
      type: 'modelArtifact',
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: 'lineup' }],
      focus: 'lineup',
    })
    const stepDone = actions[1]
    expect(
      stepDone.type === 'modelStepDone' && stepDone.durationMs,
    ).toBeGreaterThanOrEqual(0)
  })

  test('skips empty text deltas', async () => {
    const { types } = await play(
      eventsOf([
        { type: 'text', delta: '' },
        { type: 'text', delta: 'Hi.' },
        { type: 'done' },
      ]),
    )
    expect(types).toEqual(['modelText', 'answerDone'])
  })

  test.each([
    ['an error event', [{ type: 'error', reason: 'limit' }]],
    ['a stream that ends without done', [{ type: 'text', delta: 'Half' }]],
    [
      'done with an empty reply',
      [{ type: 'text', delta: '  ' }, { type: 'done' }],
    ],
    ['done with no text at all', [{ type: 'done' }]],
  ] as [string, StreamEvent[]][])('fails on %s', async (_, events) => {
    const { outcome, types } = await play(eventsOf(events))
    expect(outcome).toBe('failed')
    expect(types).not.toContain('answerDone')
  })

  test('fails when the stream throws', async () => {
    const { outcome } = await play(
      eventsOf([{ type: 'text', delta: 'Half' }], true),
    )
    expect(outcome).toBe('failed')
  })

  test('an abort from outside is not a failure', async () => {
    const controller = new AbortController()
    async function* stream(_: ChatRequest, signal: AbortSignal) {
      yield { type: 'text', delta: 'Hi' } as StreamEvent
      controller.abort()
      signal.throwIfAborted()
    }
    expect(await streamAnswer(BODY, controller, () => {}, stream)).toBe(
      'aborted',
    )
  })

  test('fails when no first event comes in time', async () => {
    vi.useFakeTimers()
    async function* stream(_: ChatRequest, signal: AbortSignal) {
      await new Promise((_, reject) =>
        signal.addEventListener('abort', () => reject(signal.reason)),
      )
      yield { type: 'done' } as StreamEvent
    }
    const controller = new AbortController()
    const outcome = streamAnswer(BODY, controller, () => {}, stream)
    await vi.advanceTimersByTimeAsync(MODEL_FIRST_EVENT_MS)
    expect(await outcome).toBe('failed')
    expect(controller.signal.aborted).toBe(true)
  })

  test('a slow answer after its first event is not timed out', async () => {
    vi.useFakeTimers()
    async function* stream() {
      yield { type: 'text', delta: 'Hi.' } as StreamEvent
      await new Promise((resolve) =>
        setTimeout(resolve, MODEL_FIRST_EVENT_MS * 2),
      )
      yield { type: 'done' } as StreamEvent
    }
    const controller = new AbortController()
    const outcome = streamAnswer(BODY, controller, () => {}, stream)
    await vi.advanceTimersByTimeAsync(MODEL_FIRST_EVENT_MS * 2)
    expect(await outcome).toBe('done')
    expect(controller.signal.aborted).toBe(false)
  })
})
