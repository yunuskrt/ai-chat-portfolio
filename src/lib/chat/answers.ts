import { INTRO_ARTIFACT } from '@/lib/chat/artifacts'
import {
  EMPTY_GENERATED,
  type AssistantMessage,
  type Message,
} from '@/lib/chat/reducer'
import type { ResolvedChat, ResolvedIntent } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'
import type { Step } from '@/lib/chat/steps'

export type Citation = ResolvedIntent['citations'][number]

export type Answer = {
  reply: string
  artifact: ArtifactId | null
  citations: Citation[]
  steps: Step[]
  // Model answers only: the item to open the artifact at
  focus: string | null
}

export type AnswerScript = Pick<ResolvedChat, 'intro' | 'fallback' | 'help'> & {
  intents: Pick<
    ResolvedIntent,
    'id' | 'reply' | 'artifact' | 'citations' | 'steps'
  >[]
}

const fallbackAnswer = (chat: AnswerScript): Answer => ({
  reply: chat.fallback,
  artifact: null,
  citations: [],
  steps: [],
  focus: null,
})

export type AnswerMessage = Pick<AssistantMessage, 'source' | 'generated'>

export const resolveAnswer = (
  { source, generated }: AnswerMessage,
  chat: AnswerScript,
): Answer => {
  switch (source.kind) {
    case 'model': {
      const { reply, artifact, citations, steps, focus } =
        generated ?? EMPTY_GENERATED
      return { reply, artifact, citations, steps, focus }
    }
    case 'intro':
      return {
        reply: chat.intro,
        artifact: INTRO_ARTIFACT,
        citations: [],
        steps: [],
        focus: null,
      }
    case 'fallback':
      return fallbackAnswer(chat)
    case 'help':
      return {
        reply: chat.help.reply,
        artifact: null,
        citations: [],
        steps: chat.help.steps,
        focus: null,
      }
    case 'intent': {
      const intent = chat.intents.find(({ id }) => id === source.intentId)
      return intent
        ? {
            reply: intent.reply,
            artifact: intent.artifact,
            citations: intent.citations,
            steps: intent.steps,
            focus: null,
          }
        : fallbackAnswer(chat)
    }
  }
}

export type ArtifactAnswer = { id: string; artifact: ArtifactId }

// The newest finished answer with a card; a running one doesn't count yet
export const latestArtifactAnswer = (
  messages: readonly Message[],
  chat: AnswerScript,
): ArtifactAnswer | null => {
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index]
    if (message.kind !== 'assistant' || message.phase !== 'done') continue
    const { artifact } = resolveAnswer(message, chat)
    if (artifact) return { id: message.id, artifact }
  }
  return null
}
