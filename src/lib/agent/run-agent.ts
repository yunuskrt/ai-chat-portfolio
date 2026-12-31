import 'server-only'
import OpenAI from 'openai'
import { toResponseInputItems } from 'openai/lib/responses/ResponseInputItems'
import type {
  Response as ModelResponse,
  ResponseCreateParamsStreaming,
  ResponseFunctionToolCall,
  ResponseInputItem,
  ResponseStreamEvent,
} from 'openai/resources/responses/responses'
import type { Locale } from '@/i18n/locales'
import { AgentError } from '@/lib/agent/errors'
import type { Knowledge } from '@/lib/agent/knowledge'
import { REASON_UNKNOWN, type TokenUsage } from '@/lib/agent/outcome'
import { buildSystemPrompt } from '@/lib/agent/prompt'
import type { ChatTurn, StreamEvent } from '@/lib/agent/protocol'
import { buildTools, runTool } from '@/lib/agent/tools'

export const MAX_AGENT_STEPS = 4
export const MAX_OUTPUT_TOKENS = 800
export const MODEL_TIMEOUT_MS = 20_000
export const MODEL_MAX_RETRIES = 1
// Ends before the route's maxDuration, so the outcome is still reported
export const ANSWER_TIMEOUT_MS = 24_000

export type ModelRequest = Omit<ResponseCreateParamsStreaming, 'stream'>

export type ModelClient = {
  stream: (
    request: ModelRequest,
    signal: AbortSignal,
  ) => Promise<AsyncIterable<ResponseStreamEvent>>
}

export const createModelClient = (apiKey: string): ModelClient => {
  const openai = new OpenAI({
    apiKey,
    maxRetries: MODEL_MAX_RETRIES,
    timeout: MODEL_TIMEOUT_MS,
  })
  return {
    stream: (request, signal) =>
      openai.responses.create({ ...request, stream: true }, { signal }),
  }
}

// Other messages can quote a key, an address or a store command
export const describeError = (error: unknown): string => {
  if (error instanceof OpenAI.APIError) {
    return `OpenAI ${error.status ?? 'network'} ${error.code ?? error.type ?? ''}`.trim()
  }
  if (error instanceof AgentError) return error.message
  if (error instanceof Error) return error.name
  return REASON_UNKNOWN
}

export type AgentRun = {
  client: ModelClient
  model: string
  locale: Locale
  messages: ChatTurn[]
  knowledge: Knowledge
  signal: AbortSignal
  timeoutMs?: number
  onError?: (error: unknown) => void
  onUsage?: (usage: TokenUsage) => void
}

type Round = { response: ModelResponse | null }

async function* streamRound(
  events: AsyncIterable<ResponseStreamEvent>,
  round: Round,
): AsyncGenerator<StreamEvent> {
  for await (const event of events) {
    switch (event.type) {
      case 'response.output_text.delta':
        yield { type: 'text', delta: event.delta }
        break
      case 'response.completed':
      case 'response.incomplete':
        round.response = event.response
        break
      case 'response.failed':
        throw new AgentError(
          `Model response failed: ${event.response.error?.code}`,
        )
      case 'error':
        throw new AgentError(`Model stream error: ${event.code ?? 'no code'}`)
    }
  }
}

const toUsage = ({ usage }: ModelResponse): TokenUsage => ({
  inputTokens: usage?.input_tokens ?? 0,
  cachedTokens: usage?.input_tokens_details?.cached_tokens ?? 0,
  outputTokens: usage?.output_tokens ?? 0,
})

const isFunctionCall = (
  item: ModelResponse['output'][number],
): item is ResponseFunctionToolCall => item.type === 'function_call'

async function* runCalls(
  calls: ResponseFunctionToolCall[],
  knowledge: Knowledge,
  input: ResponseInputItem[],
): AsyncGenerator<StreamEvent> {
  for (const call of calls) {
    const result = runTool(call, knowledge)
    if (result.step) yield { type: 'step', ...result.step }
    if (result.artifact) yield { type: 'artifact', ...result.artifact }
    if (result.step) yield { type: 'stepDone' }
    input.push({
      type: 'function_call_output',
      call_id: call.call_id,
      output: result.output,
    })
  }
}

async function* loop(run: AgentRun): AsyncGenerator<StreamEvent> {
  const { client, model, locale, messages, knowledge, signal } = run
  const instructions = buildSystemPrompt(locale, knowledge)
  const tools = buildTools(knowledge)
  const input: ResponseInputItem[] = messages.map(({ role, content }) => ({
    role,
    content,
  }))
  for (let round = 0; round <= MAX_AGENT_STEPS; round++) {
    const events = await client.stream(
      {
        model,
        instructions,
        input,
        tools,
        // The last round must answer: no more tool calls
        tool_choice: round === MAX_AGENT_STEPS ? 'none' : 'auto',
        store: false,
        reasoning: { effort: 'none' },
        include: ['reasoning.encrypted_content'],
        max_output_tokens: MAX_OUTPUT_TOKENS,
      },
      signal,
    )
    const state: Round = { response: null }
    yield* streamRound(events, state)
    if (!state.response) throw new AgentError('Model stream ended early')
    run.onUsage?.(toUsage(state.response))
    const calls = state.response.output.filter(isFunctionCall)
    if (calls.length === 0) return
    input.push(...toResponseInputItems(state.response.output))
    yield* runCalls(calls, knowledge, input)
  }
}

export async function* runAgent(run: AgentRun): AsyncGenerator<StreamEvent> {
  const timeout = AbortSignal.timeout(run.timeoutMs ?? ANSWER_TIMEOUT_MS)
  const signal = AbortSignal.any([run.signal, timeout])
  try {
    yield* loop({ ...run, signal })
    yield { type: 'done' }
  } catch (error) {
    if (run.signal.aborted) return
    run.onError?.(timeout.aborted ? new AgentError('answer timeout') : error)
    yield { type: 'error', reason: 'failed' }
  }
}
