import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  CHAT_ENDPOINT,
  ModelStreamError,
  parseEvent,
  readEvents,
  splitLines,
  streamChat,
} from '@/lib/agent/client'
import { encodeEvent, type StreamEvent } from '@/lib/agent/protocol'

const encoder = new TextEncoder()

const streamOf = (chunks: Uint8Array[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(chunk))
      controller.close()
    },
  })

const collectBytes = async (chunks: Uint8Array[]) => {
  const events: StreamEvent[] = []
  for await (const event of readEvents(streamOf(chunks))) events.push(event)
  return events
}

const collect = (chunks: string[]) =>
  collectBytes(chunks.map((chunk) => encoder.encode(chunk)))

describe('splitLines', () => {
  test('keeps an unfinished line for the next chunk', () => {
    expect(splitLines('', '{"a":1}\n{"b"')).toEqual({
      lines: ['{"a":1}'],
      rest: '{"b"',
    })
    expect(splitLines('{"b"', ':2}\n')).toEqual({
      lines: ['{"b":2}'],
      rest: '',
    })
  })

  test('drops blank lines', () => {
    expect(splitLines('', '\n\n{"a":1}\n\n')).toEqual({
      lines: ['{"a":1}'],
      rest: '',
    })
  })
})

describe('parseEvent', () => {
  test('returns a valid event', () => {
    expect(parseEvent('{"type":"text","delta":"Hi"}')).toEqual({
      type: 'text',
      delta: 'Hi',
    })
  })

  test.each([
    ['not JSON', '{"type":'],
    ['an unknown event', '{"type":"tool","name":"x"}'],
    ['an extra field', '{"type":"done","extra":1}'],
    [
      'an unknown artifact',
      '{"type":"artifact","artifact":"x","citations":[]}',
    ],
  ])('throws on %s', (_, line) => {
    expect(() => parseEvent(line)).toThrow(ModelStreamError)
  })
})

describe('readEvents', () => {
  const EVENTS: StreamEvent[] = [
    { type: 'step', tool: 'read', arg: 'projects.json' },
    { type: 'stepDone' },
    { type: 'text', delta: 'Çok güzel ' },
    { type: 'done' },
  ]
  const body = EVENTS.map(encodeEvent).join('')

  test('reads events split across chunks, even inside a character', async () => {
    const bytes = encoder.encode(body)
    // The second byte of Ç starts the third chunk
    const cut = encoder.encode(body.slice(0, body.indexOf('Ç'))).length + 1
    const chunks = [bytes.slice(0, 10), bytes.slice(10, cut), bytes.slice(cut)]
    expect(await collectBytes(chunks)).toEqual(EVENTS)
    expect(await collect(body.split(''))).toEqual(EVENTS)
  })

  test('reads a last line without a newline', async () => {
    expect(await collect(['{"type":"done"}'])).toEqual([{ type: 'done' }])
  })

  test('throws at the first invalid line', async () => {
    await expect(
      collect([encodeEvent({ type: 'stepDone' }), 'oops\n']),
    ).rejects.toThrow(ModelStreamError)
  })
})

describe('streamChat', () => {
  const REQUEST = {
    locale: 'tr' as const,
    messages: [{ role: 'user' as const, content: 'Merhaba' }],
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('posts the request as JSON with the signal and reads events', async () => {
    const fetch = vi.fn(
      async () =>
        new Response(
          encodeEvent({ type: 'text', delta: 'Selam' }) +
            encodeEvent({ type: 'done' }),
        ),
    )
    vi.stubGlobal('fetch', fetch)
    const signal = new AbortController().signal
    const events: StreamEvent[] = []
    for await (const event of streamChat(REQUEST, signal)) events.push(event)
    expect(events).toEqual([{ type: 'text', delta: 'Selam' }, { type: 'done' }])
    expect(fetch).toHaveBeenCalledWith(CHAT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(REQUEST),
      signal,
    })
  })

  test.each([429, 400, 500])('throws on HTTP %i', async (status) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('{"type":"error","reason":"limit"}', { status }),
      ),
    )
    const run = async () => {
      for await (const event of streamChat(
        REQUEST,
        new AbortController().signal,
      ))
        void event
    }
    await expect(run()).rejects.toThrow(ModelStreamError)
  })
})
