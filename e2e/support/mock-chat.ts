import { expect, type Page } from '@playwright/test'
import { CHAT_ENDPOINT } from '@/lib/agent/client'
import {
  encodeEvent,
  type ChatRequest,
  type StreamEvent,
} from '@/lib/agent/protocol'

type Call = {
  body: ChatRequest
  isOpen: boolean
  send: (lines: string) => void
  end: () => void
  refuse: (status: number) => void
}

declare global {
  interface Window {
    chatCalls?: Call[]
  }
}

// Runs in the page: page.route can't send an answer piece by piece
const installFetch = (endpoint: string) => {
  const original = window.fetch.bind(window)
  const calls: Call[] = []
  window.chatCalls = calls
  window.fetch = (input, init) => {
    const address = input instanceof Request ? input.url : input
    if (new URL(address, window.location.href).pathname !== endpoint) {
      return original(input, init)
    }
    return new Promise<Response>((resolve, reject) => {
      const encoder = new TextEncoder()
      let controller: ReadableStreamDefaultController<Uint8Array> | null = null
      const start = () => {
        if (controller) return controller
        const stream = new ReadableStream<Uint8Array>({
          start: (created) => {
            controller = created
          },
        })
        resolve(new Response(stream, { status: 200 }))
        return controller!
      }
      const call: Call = {
        body: JSON.parse(String(init?.body)),
        isOpen: true,
        send: (lines) => start().enqueue(encoder.encode(lines)),
        end: () => {
          call.isOpen = false
          start().close()
        },
        refuse: (status) => {
          call.isOpen = false
          resolve(new Response('{}', { status }))
        },
      }
      init?.signal?.addEventListener('abort', () => {
        if (!call.isOpen) return
        call.isOpen = false
        const aborted = new DOMException('Aborted', 'AbortError')
        reject(aborted)
        controller?.error(aborted)
      })
      calls.push(call)
    })
  }
}

// Plays the endpoint: a test decides when each part of an answer arrives
export class ModelMock {
  constructor(private readonly page: Page) {}

  install = () => this.page.addInitScript(installFetch, CHAT_ENDPOINT)

  // Resolves once the page waits for an answer
  asked = () =>
    expect
      .poll(() =>
        this.page.evaluate(() => window.chatCalls?.at(-1)?.isOpen ?? false),
      )
      .toBe(true)

  send = async (...events: StreamEvent[]) => {
    await this.asked()
    await this.page.evaluate(
      (lines) => window.chatCalls?.at(-1)?.send(lines),
      events.map(encodeEvent).join(''),
    )
  }

  // Ends the connection; without a "done" event the answer failed
  end = async () => {
    await this.asked()
    await this.page.evaluate(() => window.chatCalls?.at(-1)?.end())
  }

  refuse = async (status: number) => {
    await this.asked()
    await this.page.evaluate(
      (code) => window.chatCalls?.at(-1)?.refuse(code),
      status,
    )
  }

  answer = async (...events: StreamEvent[]) => {
    await this.send(...events, { type: 'done' })
    await this.end()
  }

  requests = () =>
    this.page.evaluate(() => window.chatCalls?.map(({ body }) => body) ?? [])
}
