import type { AnswerSource } from '@/lib/chat/reducer'
import { INTRO_ARTIFACT } from '@/lib/chat/artifacts'
import type { ResolvedChat, ResolvedIntent } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'
import type { Step } from '@/lib/chat/steps'

export type Citation = ResolvedIntent['citations'][number]

export type Answer = {
  reply: string
  artifact: ArtifactId | null
  citations: Citation[]
  steps: Step[]
}

export type AnswerScript = Pick<ResolvedChat, 'intro' | 'fallback'> & {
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
})

export const resolveAnswer = (
  source: AnswerSource,
  chat: AnswerScript,
): Answer => {
  switch (source.kind) {
    case 'intro':
      return {
        reply: chat.intro,
        artifact: INTRO_ARTIFACT,
        citations: [],
        steps: [],
      }
    case 'fallback':
      return fallbackAnswer(chat)
    case 'intent': {
      const intent = chat.intents.find(({ id }) => id === source.intentId)
      return intent
        ? {
            reply: intent.reply,
            artifact: intent.artifact,
            citations: intent.citations,
            steps: intent.steps,
          }
        : fallbackAnswer(chat)
    }
  }
}
