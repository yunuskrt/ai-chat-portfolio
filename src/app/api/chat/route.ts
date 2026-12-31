import { after } from 'next/server'
import { outcomeAlert, sendAlert } from '@/lib/agent/alerts'
import { getAgentEnv } from '@/lib/agent/env'
import { getKnowledge } from '@/lib/agent/knowledge'
import { checkLimits, getLimitStore } from '@/lib/agent/limits'
import { trackOutcome, type OutcomeRecord } from '@/lib/agent/outcome'
import {
  chatRequestSchema,
  encodeEvent,
  type StreamEvent,
} from '@/lib/agent/protocol'
import {
  createModelClient,
  describeError,
  runAgent,
  type ModelClient,
} from '@/lib/agent/run-agent'
import { getVisitorId } from '@/lib/agent/visitor'

// Seconds; must stay a literal for the build to read it
export const maxDuration = 30

const STREAM_HEADERS = {
  'Content-Type': 'application/x-ndjson; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
}

const FAILED: StreamEvent = { type: 'error', reason: 'failed' }
const LIMIT: StreamEvent = { type: 'error', reason: 'limit' }

// One line per question; runs after the response, so nobody waits
const report = async (record: OutcomeRecord) => {
  console.info(`[api/chat] ${JSON.stringify(record)}`)
  const alert = outcomeAlert(record)
  if (alert) await sendAlert(alert)
}

let client: ModelClient | null = null

const getClient = (apiKey: string): ModelClient => {
  client ??= createModelClient(apiKey)
  return client
}

const toStream = (events: AsyncGenerator<StreamEvent>) => {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await events.next()
      if (done) controller.close()
      else controller.enqueue(encoder.encode(encodeEvent(value)))
    },
    async cancel() {
      await events.return(undefined)
    },
  })
}

async function* failed(): AsyncGenerator<StreamEvent> {
  yield FAILED
}

const readBody = async (request: Request): Promise<unknown> => {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export const POST = async (request: Request) => {
  const parsed = chatRequestSchema.safeParse(await readBody(request))
  if (!parsed.success) return Response.json(FAILED, { status: 400 })
  const { locale, messages } = parsed.data
  const tracker = trackOutcome(locale)
  const env = getAgentEnv()
  if (!env) {
    const record = tracker.refuse('failed', 'OpenAI settings missing')
    after(() => report(record))
    return new Response(toStream(failed()), { headers: STREAM_HEADERS })
  }
  const limits = await checkLimits(
    getVisitorId(request.headers),
    getLimitStore(),
    (error) => tracker.setReason(describeError(error)),
  )
  if (!limits.ok) {
    const record = tracker.refuse('limited', limits.scope)
    after(() => report(record))
    return Response.json(LIMIT, { status: 429 })
  }
  const events = runAgent({
    client: getClient(env.OPENAI_API_KEY),
    model: env.OPENAI_MODEL,
    locale,
    messages,
    knowledge: getKnowledge(locale),
    signal: request.signal,
    onError: (error) => tracker.setReason(describeError(error)),
    onUsage: tracker.addUsage,
  })
  const ended = Promise.withResolvers<OutcomeRecord>()
  after(async () => report(await ended.promise))
  return new Response(toStream(tracker.watch(events, ended.resolve)), {
    headers: STREAM_HEADERS,
  })
}
