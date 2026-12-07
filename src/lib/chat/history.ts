import {
  MAX_HISTORY_CHARS,
  MAX_MESSAGE_CHARS,
  MAX_TURNS,
  type ChatTurn,
} from '@/lib/agent/protocol'
import { resolveAnswer, type AnswerScript } from '@/lib/chat/answers'
import type { AnswerSource, Message } from '@/lib/chat/reducer'

// The intro, help and fallback say nothing about the portfolio
const isRemembered = (source: AnswerSource) =>
  source.kind === 'intent' || source.kind === 'model'

const clip = (text: string, max: number) => text.trim().slice(0, max)

// Earlier pairs kept, so the history always starts with a question
const MAX_PAIRS = Math.floor((MAX_TURNS - 1) / 2)

// Finished question and answer pairs; a left-out answer drops its question
const pastPairs = (
  messages: readonly Message[],
  chat: AnswerScript,
): ChatTurn[][] =>
  messages.flatMap((message, index): ChatTurn[][] => {
    const question = messages[index - 1]
    if (message.kind !== 'assistant' || question?.kind !== 'user') return []
    if (message.phase !== 'done' || !isRemembered(message.source)) return []
    const reply = clip(resolveAnswer(message, chat).reply, MAX_HISTORY_CHARS)
    if (reply === '') return []
    return [
      [
        { role: 'user', content: clip(question.text, MAX_MESSAGE_CHARS) },
        { role: 'assistant', content: reply },
      ],
    ]
  })

// The turns sent to the model: the newest ones, ending with this question
export const buildHistory = (
  messages: readonly Message[],
  chat: AnswerScript,
  text: string,
): ChatTurn[] => [
  ...pastPairs(messages, chat).slice(-MAX_PAIRS).flat(),
  { role: 'user', content: clip(text, MAX_MESSAGE_CHARS) },
]
