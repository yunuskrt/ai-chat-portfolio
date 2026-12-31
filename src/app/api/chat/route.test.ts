import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const afterTasks = vi.hoisted((): (() => unknown)[] => [])

vi.mock('next/server', () => ({
  after: (task: () => unknown) => afterTasks.push(task),
}))

const QUESTION = 'Where does my secret question go?'
const REPLY = 'A private reply.'
const IP = '203.0.113.7'
const KEY = 'sk-test-secret-key'
const STORE_URL = 'https://store.example.com'
const STORE_TOKEN = 'store-token-secret'
const PRIVATE = [QUESTION, REPLY, IP, KEY, STORE_URL, STORE_TOKEN]

const usage = {
  input_tokens: 120,
  input_tokens_details: { cached_tokens: 40 },
  output_tokens: 15,
}

const modelAnswer = () => {
  const events = [
    { type: 'response.output_text.delta', delta: REPLY },
    { type: 'response.completed', response: { output: [], usage } },
  ]
  const body = events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}`)
  return new Response(`${body.join('\n\n')}\n\n`, {
    headers: { 'Content-Type': 'text/event-stream' },
  })
}

const wrongKey = () =>
  Response.json(
    { error: { code: 'invalid_api_key', message: `Incorrect key: ${KEY}` } },
    { status: 401 },
  )

describe('POST /api/chat', () => {
  const alerts: string[] = []
  const info = vi.fn()
  let model: () => Response

  // Every network call goes through this one fake
  const fakeFetch = async (input: unknown, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url.includes('sentry')) {
      alerts.push(`${url} ${JSON.stringify(init?.headers)} ${init?.body}`)
      return new Response()
    }
    if (url.includes('openai')) return model()
    throw new Error(`${url} refused ${STORE_TOKEN} for ${IP}`)
  }

  const ask = async () => {
    const { POST } = await import('@/app/api/chat/route')
    const response = await POST(
      new Request('https://example.com/api/chat', {
        method: 'POST',
        headers: { 'x-real-ip': IP },
        body: JSON.stringify({
          locale: 'en',
          messages: [{ role: 'user', content: QUESTION }],
        }),
      }),
    )
    const body = await response.text()
    for (const task of afterTasks.splice(0)) await task()
    const lines = info.mock.calls.map(([line]) => String(line))
    const record = JSON.parse(lines[0].replace('[api/chat] ', ''))
    return { status: response.status, body, lines, record }
  }

  const expectPrivate = (lines: string[]) => {
    const sent = [...lines, ...alerts].join('\n')
    for (const text of PRIVATE) expect(sent).not.toContain(text)
  }

  beforeEach(() => {
    vi.resetModules()
    alerts.length = 0
    info.mockReset()
    model = modelAnswer
    vi.stubGlobal('fetch', fakeFetch)
    vi.spyOn(console, 'info').mockImplementation(info)
    vi.stubEnv('OPENAI_API_KEY', KEY)
    vi.stubEnv('OPENAI_MODEL', 'gpt-6-luna')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
    vi.stubEnv('SENTRY_DSN', 'https://publickey@o1.ingest.de.sentry.io/42')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('logs one line for an answer and sends no alert', async () => {
    const { body, lines, record } = await ask()
    expect(body).toContain(REPLY)
    expect(lines).toHaveLength(1)
    expect(record).toMatchObject({
      outcome: 'answered',
      reason: null,
      rounds: 1,
      inputTokens: 120,
      cachedTokens: 40,
      outputTokens: 15,
    })
    expect(alerts).toEqual([])
    expectPrivate(lines)
  })

  it('alerts when the key is wrong, without private data', async () => {
    model = wrongKey
    const { body, lines, record } = await ask()
    expect(body).toBe('{"type":"error","reason":"failed"}\n')
    expect(lines).toHaveLength(1)
    expect(record).toMatchObject({
      outcome: 'failed',
      reason: 'OpenAI 401 invalid_api_key',
    })
    expect(alerts).toHaveLength(1)
    expect(alerts[0]).toContain('Live chat failed: OpenAI 401 invalid_api_key')
    expectPrivate(lines)
  })

  it('alerts when the counter store is down, without private data', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', STORE_URL)
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', STORE_TOKEN)
    const { status, lines, record } = await ask()
    expect(status).toBe(429)
    expect(lines).toHaveLength(1)
    expect(record.outcome).toBe('limited')
    expect(record.reason).toMatch(/^store: \w+$/)
    expect(alerts).toHaveLength(1)
    expectPrivate(lines)
  })

  it('alerts when the OpenAI settings are missing', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    const { record } = await ask()
    expect(record).toMatchObject({
      outcome: 'failed',
      reason: 'OpenAI settings missing',
    })
    expect(alerts).toHaveLength(1)
  })
})
