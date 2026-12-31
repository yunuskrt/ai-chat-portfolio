import { z } from 'zod'
import { LOCALES } from '@/i18n/locales'
import { artifactIdSchema } from '@/lib/content/schemas'

export const MAX_MESSAGE_CHARS = 500
export const MAX_HISTORY_CHARS = 2000
export const MAX_TURNS = 10

const userTurnSchema = z.strictObject({
  role: z.literal('user'),
  content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
})

const assistantTurnSchema = z.strictObject({
  role: z.literal('assistant'),
  content: z.string().trim().min(1).max(MAX_HISTORY_CHARS),
})

export const chatTurnSchema = z.discriminatedUnion('role', [
  userTurnSchema,
  assistantTurnSchema,
])

export const chatRequestSchema = z.strictObject({
  locale: z.enum(LOCALES),
  messages: z
    .array(chatTurnSchema)
    .min(1)
    .max(MAX_TURNS)
    .refine((turns) => turns.at(-1)?.role === 'user', {
      error: 'The last turn must be the visitor’s',
    }),
})

export const citationSchema = z.strictObject({
  artifact: artifactIdSchema,
  anchor: z.string().min(1),
})

export const stepSchema = z.strictObject({
  tool: z.string().min(1),
  arg: z.string().min(1),
})

export const ERROR_REASONS = ['failed', 'limit'] as const

export const streamEventSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('step'), ...stepSchema.shape }),
  z.strictObject({ type: z.literal('stepDone') }),
  z.strictObject({
    type: z.literal('artifact'),
    artifact: artifactIdSchema,
    citations: z.array(citationSchema),
    focus: z.string().min(1).nullable(),
  }),
  z.strictObject({ type: z.literal('text'), delta: z.string() }),
  z.strictObject({ type: z.literal('done') }),
  z.strictObject({ type: z.literal('error'), reason: z.enum(ERROR_REASONS) }),
])

export type ChatTurn = z.infer<typeof chatTurnSchema>
export type ChatRequest = z.infer<typeof chatRequestSchema>
export type Citation = z.infer<typeof citationSchema>
export type AgentStep = z.infer<typeof stepSchema>
export type StreamEvent = z.infer<typeof streamEventSchema>
export type ErrorReason = (typeof ERROR_REASONS)[number]

export const encodeEvent = (event: StreamEvent): string =>
  `${JSON.stringify(event)}\n`
