import {
  streamEventSchema,
  type ChatRequest,
  type StreamEvent,
} from '@/lib/agent/protocol'

export const CHAT_ENDPOINT = '/api/chat'

// Any reason the model answer can't be shown; the matcher answers instead
export class ModelStreamError extends Error {}

export type LineBuffer = { lines: string[]; rest: string }

// Complete lines only; the unfinished tail waits for the next chunk
export const splitLines = (rest: string, chunk: string): LineBuffer => {
  const parts = (rest + chunk).split('\n')
  const tail = parts.pop() ?? ''
  return { lines: parts.filter((line) => line.trim() !== ''), rest: tail }
}

export const parseEvent = (line: string): StreamEvent => {
  let value: unknown
  try {
    value = JSON.parse(line)
  } catch {
    throw new ModelStreamError('Invalid line')
  }
  const event = streamEventSchema.safeParse(value)
  if (!event.success) throw new ModelStreamError('Unknown event')
  return event.data
}

export async function* readEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<StreamEvent> {
  const decoder = new TextDecoder()
  const reader = body.getReader()
  let rest = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      const chunk = done
        ? decoder.decode()
        : decoder.decode(value, { stream: true })
      const buffer = splitLines(rest, done ? `${chunk}\n` : chunk)
      rest = buffer.rest
      for (const line of buffer.lines) yield parseEvent(line)
      if (done) return
    }
  } finally {
    reader.releaseLock()
  }
}

// The one call to the endpoint; aborting the signal ends the stream
export async function* streamChat(
  request: ChatRequest,
  signal: AbortSignal,
): AsyncGenerator<StreamEvent> {
  const response = await fetch(CHAT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  if (!response.ok || !response.body) {
    throw new ModelStreamError(`HTTP ${response.status}`)
  }
  yield* readEvents(response.body)
}
