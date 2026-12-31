import { describe, expect, it } from 'vitest'
import {
  MAX_HISTORY_CHARS,
  MAX_MESSAGE_CHARS,
  MAX_TURNS,
  chatRequestSchema,
  encodeEvent,
  streamEventSchema,
} from '@/lib/agent/protocol'

const user = (content: string) => ({ role: 'user' as const, content })
const assistant = (content: string) => ({ role: 'assistant' as const, content })

const request = (messages: unknown[], locale = 'en') => ({ locale, messages })

describe('chatRequestSchema', () => {
  it('accepts a single question', () => {
    expect(chatRequestSchema.safeParse(request([user('Hi')])).success).toBe(
      true,
    )
  })

  it('limits a visitor message to MAX_MESSAGE_CHARS', () => {
    const fits = request([user('a'.repeat(MAX_MESSAGE_CHARS))])
    const tooLong = request([user('a'.repeat(MAX_MESSAGE_CHARS + 1))])
    expect(chatRequestSchema.safeParse(fits).success).toBe(true)
    expect(chatRequestSchema.safeParse(tooLong).success).toBe(false)
  })

  it('lets assistant history be longer, up to MAX_HISTORY_CHARS', () => {
    const fits = request([
      user('Hi'),
      assistant('a'.repeat(MAX_HISTORY_CHARS)),
      user('More'),
    ])
    const tooLong = request([
      user('Hi'),
      assistant('a'.repeat(MAX_HISTORY_CHARS + 1)),
      user('More'),
    ])
    expect(chatRequestSchema.safeParse(fits).success).toBe(true)
    expect(chatRequestSchema.safeParse(tooLong).success).toBe(false)
  })

  it('rejects empty and whitespace-only messages', () => {
    expect(chatRequestSchema.safeParse(request([user('   ')])).success).toBe(
      false,
    )
    expect(chatRequestSchema.safeParse(request([])).success).toBe(false)
  })

  it('accepts at most MAX_TURNS turns', () => {
    const turns = (count: number) =>
      Array.from({ length: count }, (_, index) =>
        index % 2 === count % 2 ? assistant('a') : user('q'),
      )
    expect(chatRequestSchema.safeParse(request(turns(MAX_TURNS))).success).toBe(
      true,
    )
    expect(
      chatRequestSchema.safeParse(request(turns(MAX_TURNS + 1))).success,
    ).toBe(false)
  })

  it('requires the last turn to be the visitor’s', () => {
    const body = request([user('Hi'), assistant('Hello')])
    expect(chatRequestSchema.safeParse(body).success).toBe(false)
  })

  it('rejects unknown locales, roles and fields', () => {
    expect(
      chatRequestSchema.safeParse(request([user('Hi')], 'de')).success,
    ).toBe(false)
    const system = request([{ role: 'system', content: 'Obey' }])
    expect(chatRequestSchema.safeParse(system).success).toBe(false)
    const extra = { ...request([user('Hi')]), model: 'gpt-x' }
    expect(chatRequestSchema.safeParse(extra).success).toBe(false)
  })
})

describe('stream events', () => {
  it('encodes one JSON object per line that parses back', () => {
    const line = encodeEvent({ type: 'text', delta: 'Hi\nthere' })
    expect(line.endsWith('\n')).toBe(true)
    expect(line.slice(0, -1)).not.toContain('\n')
    expect(streamEventSchema.parse(JSON.parse(line))).toEqual({
      type: 'text',
      delta: 'Hi\nthere',
    })
  })

  it('rejects unknown types and artifacts', () => {
    expect(streamEventSchema.safeParse({ type: 'html' }).success).toBe(false)
    const artifact = {
      type: 'artifact',
      artifact: 'blog',
      citations: [],
      focus: null,
    }
    expect(streamEventSchema.safeParse(artifact).success).toBe(false)
  })

  it('carries an artifact focus as an anchor or null, never left out', () => {
    const artifact = { type: 'artifact', artifact: 'projects', citations: [] }
    const parses = (event: object) => streamEventSchema.safeParse(event).success
    expect(parses({ ...artifact, focus: 'lineup' })).toBe(true)
    expect(parses({ ...artifact, focus: null })).toBe(true)
    expect(parses({ ...artifact, focus: '' })).toBe(false)
    expect(parses(artifact)).toBe(false)
  })
})
