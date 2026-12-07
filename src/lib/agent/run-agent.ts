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
import type { Knowledge } from '@/lib/agent/knowledge'
import { buildSystemPrompt } from '@/lib/agent/prompt'
import type { ChatTurn, StreamEvent } from '@/lib/agent/protocol'
import { buildTools, runTool } from '@/lib/agent/tools'

export const MAX_AGENT_STEPS = 4
export const MAX_OUTPUT_TOKENS = 800
export const MODEL_TIMEOUT_MS = 20_000
export const MODEL_MAX_RETRIES = 1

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

// API messages can quote part of the key: log status and code only
export const describeError = (error: unknown): string => {
  if (error instanceof OpenAI.APIError) {
    return `OpenAI ${error.status ?? 'network'} ${error.code ?? error.type ?? ''}`.trim()
  }
  if (error instanceof Error) return error.message
  return 'unknown error'
}

export type AgentRun = {
  client: ModelClient
  model: string
  locale: Locale
  messages: ChatTurn[]
  knowledge: Knowledge
  signal: AbortSignal
  onError?: (error: unknown) => void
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
        throw new Error(`Model response failed: ${event.response.error?.code}`)
      case 'error':
        throw new Error(`Model stream error: ${event.code ?? event.message}`)
    }
  }
}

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
    if (!state.response) throw new Error('Model stream ended early')
    const calls = state.response.output.filter(isFunctionCall)
    if (calls.length === 0) return
    input.push(...toResponseInputItems(state.response.output))
    yield* runCalls(calls, knowledge, input)
  }
}

export async function* runAgent(run: AgentRun): AsyncGenerator<StreamEvent> {
  try {
    yield* loop(run)
    yield { type: 'done' }
  } catch (error) {
    if (run.signal.aborted) return
    run.onError?.(error)
    yield { type: 'error', reason: 'failed' }
  }
}
