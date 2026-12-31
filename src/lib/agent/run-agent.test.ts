import OpenAI from 'openai'
import type { ResponseStreamEvent } from 'openai/resources/responses/responses'
import { describe, expect, it, vi } from 'vitest'
import { AgentError } from '@/lib/agent/errors'
import { buildKnowledge } from '@/lib/agent/knowledge'
import type { StreamEvent } from '@/lib/agent/protocol'
import {
  MAX_AGENT_STEPS,
  describeError,
  runAgent,
  type AgentRun,
  type ModelClient,
  type ModelRequest,
} from '@/lib/agent/run-agent'
import { getPortfolio } from '@/lib/content/load'

const knowledge = buildKnowledge(getPortfolio('en'))

const delta = (text: string) =>
  ({ type: 'response.output_text.delta', delta: text }) as ResponseStreamEvent

const completed = (output: unknown[] = []) =>
  ({ type: 'response.completed', response: { output } }) as ResponseStreamEvent

const functionCall = (name: string, args: unknown, id = 'call_1') => ({
  type: 'function_call',
  id: `fc_${id}`,
  call_id: id,
  name,
  arguments: JSON.stringify(args),
  status: 'completed',
})

async function* toIterable(events: ResponseStreamEvent[]) {
  yield* events
}

const fakeClient = (rounds: ResponseStreamEvent[][]) => {
  const requests: ModelRequest[] = []
  const client: ModelClient = {
    stream: async (request) => {
      requests.push(structuredClone(request))
      return toIterable(
        rounds[Math.min(requests.length - 1, rounds.length - 1)],
      )
    },
  }
  return { client, requests }
}

const collect = async (
  client: ModelClient,
  options: Partial<
    Pick<AgentRun, 'signal' | 'timeoutMs' | 'onError' | 'onUsage'>
  > = {},
) => {
  const events: StreamEvent[] = []
  for await (const event of runAgent({
    client,
    model: 'gpt-6-luna',
    locale: 'en',
    messages: [{ role: 'user', content: 'What have you built?' }],
    knowledge,
    signal: options.signal ?? new AbortController().signal,
    timeoutMs: options.timeoutMs,
    onError: options.onError,
    onUsage: options.onUsage,
  })) {
    events.push(event)
  }
  return events
}

describe('runAgent', () => {
  it('streams a text-only answer, then done', async () => {
    const { client, requests } = fakeClient([
      [delta('Hello'), delta(' there'), completed()],
    ])
    expect(await collect(client)).toEqual([
      { type: 'text', delta: 'Hello' },
      { type: 'text', delta: ' there' },
      { type: 'done' },
    ])
    expect(requests).toHaveLength(1)
    expect(requests[0]).toMatchObject({
      model: 'gpt-6-luna',
      store: false,
      reasoning: { effort: 'none' },
      tool_choice: 'auto',
    })
  })

  it('runs one tool round, then answers with the tool output in input', async () => {
    const read = functionCall('read_section', { section: 'projects' }, 'a')
    const show = functionCall(
      'show_artifact',
      { artifact: 'projects', found: true, anchors: [], focus: null },
      'b',
    )
    const { client, requests } = fakeClient([
      [completed([read, show])],
      [delta('My projects.'), completed()],
    ])
    expect(await collect(client)).toEqual([
      { type: 'step', tool: 'read', arg: 'projects.json' },
      { type: 'stepDone' },
      { type: 'step', tool: 'render', arg: 'projects.tsx' },
      { type: 'artifact', artifact: 'projects', citations: [], focus: null },
      { type: 'stepDone' },
      { type: 'text', delta: 'My projects.' },
      { type: 'done' },
    ])
    const input = requests[1].input as { type?: string; call_id?: string }[]
    expect(input.filter((item) => item.type === 'function_call')).toHaveLength(
      2,
    )
    const outputs = input.filter((item) => item.type === 'function_call_output')
    expect(outputs.map((item) => item.call_id)).toEqual(['a', 'b'])
  })

  it('reports the tokens of every round', async () => {
    const read = functionCall('read_section', { section: 'projects' })
    const round = (output: unknown[], input: number, cached: number) =>
      ({
        type: 'response.completed',
        response: {
          output,
          usage: {
            input_tokens: input,
            input_tokens_details: { cached_tokens: cached },
            output_tokens: 20,
          },
        },
      }) as ResponseStreamEvent
    const { client } = fakeClient([
      [round([read], 100, 0)],
      [delta('Done.'), round([], 300, 80)],
    ])
    const onUsage = vi.fn()
    await collect(client, { onUsage })
    expect(onUsage.mock.calls).toEqual([
      [{ inputTokens: 100, cachedTokens: 0, outputTokens: 20 }],
      [{ inputTokens: 300, cachedTokens: 80, outputTokens: 20 }],
    ])
  })

  it('stops calling tools after MAX_AGENT_STEPS rounds', async () => {
    const read = functionCall('read_section', { section: 'skills' })
    const { client, requests } = fakeClient([[completed([read])]])
    const events = await collect(client)
    expect(requests).toHaveLength(MAX_AGENT_STEPS + 1)
    expect(requests.at(-1)?.tool_choice).toBe('none')
    expect(requests.slice(0, -1).every((r) => r.tool_choice === 'auto')).toBe(
      true,
    )
    expect(events.at(-1)).toEqual({ type: 'done' })
  })

  it('ends with a failed event when the API fails', async () => {
    const onError = vi.fn()
    const client: ModelClient = {
      stream: async () => {
        throw new Error('503')
      },
    }
    expect(await collect(client, { onError })).toEqual([
      { type: 'error', reason: 'failed' },
    ])
    expect(onError).toHaveBeenCalledOnce()
  })

  it('fails when the stream reports an error or ends early', async () => {
    const streamError = {
      type: 'error',
      code: 'server_error',
      message: 'boom',
    } as ResponseStreamEvent
    const errored = fakeClient([[delta('Hi'), streamError]])
    expect((await collect(errored.client)).at(-1)).toEqual({
      type: 'error',
      reason: 'failed',
    })
    const cut = fakeClient([[delta('Hi')]])
    expect((await collect(cut.client)).at(-1)).toEqual({
      type: 'error',
      reason: 'failed',
    })
  })

  it('ends quietly when the request is aborted', async () => {
    const controller = new AbortController()
    const onError = vi.fn()
    const client: ModelClient = {
      stream: async () => {
        controller.abort()
        throw new Error('aborted')
      },
    }
    expect(
      await collect(client, { signal: controller.signal, onError }),
    ).toEqual([])
    expect(onError).not.toHaveBeenCalled()
  })

  it('fails an answer that outlives its time limit', async () => {
    const onError = vi.fn()
    const client: ModelClient = {
      stream: (_request, signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('aborted')))
        }),
    }
    expect(await collect(client, { timeoutMs: 10, onError })).toEqual([
      { type: 'error', reason: 'failed' },
    ])
    expect(describeError(onError.mock.calls[0][0])).toBe('answer timeout')
  })

  it('keeps the streamed text of an answer cut by the token limit', async () => {
    const incomplete = {
      type: 'response.incomplete',
      response: { output: [] },
    } as unknown as ResponseStreamEvent
    const { client } = fakeClient([[delta('Partial'), incomplete]])
    expect(await collect(client)).toEqual([
      { type: 'text', delta: 'Partial' },
      { type: 'done' },
    ])
  })

  it('fails when the model reports a failed response', async () => {
    const failedEvent = {
      type: 'response.failed',
      response: { output: [], error: { code: 'server_error' } },
    } as unknown as ResponseStreamEvent
    const { client } = fakeClient([[failedEvent]])
    expect(await collect(client)).toEqual([{ type: 'error', reason: 'failed' }])
  })

  it('answers a rejected tool call without a step', async () => {
    const bad = functionCall('read_section', { section: 'salary' })
    const { client, requests } = fakeClient([
      [completed([bad])],
      [delta('No.'), completed()],
    ])
    expect(await collect(client)).toEqual([
      { type: 'text', delta: 'No.' },
      { type: 'done' },
    ])
    const input = requests[1].input as { type?: string; output?: string }[]
    const output = input.find((item) => item.type === 'function_call_output')
    expect(output?.output).toContain('Unknown section')
  })
})

describe('describeError', () => {
  it('logs only the status and code of an API error, never its message', () => {
    const error = new OpenAI.APIError(
      401,
      { code: 'invalid_api_key', message: 'Incorrect API key: sk-abc***wxyz' },
      'Incorrect API key: sk-abc***wxyz',
      new Headers(),
    )
    const text = describeError(error)
    expect(text).toBe('OpenAI 401 invalid_api_key')
    expect(text).not.toContain('sk-')
  })

  it('describes our own errors by their message', () => {
    expect(describeError(new AgentError('Model stream ended early'))).toBe(
      'Model stream ended early',
    )
  })

  it('describes any other error by its name only', () => {
    const secret = new TypeError('fetch failed: https://user:pw@example.com')
    expect(describeError(secret)).toBe('TypeError')
    expect(describeError('boom')).toBe('unknown error')
  })
})
