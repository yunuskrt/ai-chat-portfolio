import React, { useMemo } from 'react'
import SuggestionChips, {
  type SuggestionChip,
} from '@/components/chat/SuggestionChips'
import ArtifactCard from '@/components/chat/message-stream/assistant-message/ArtifactCard'
import Citations from '@/components/chat/message-stream/assistant-message/Citations'
import ReplyText from '@/components/chat/message-stream/assistant-message/ReplyText'
import StepsBlock from '@/components/chat/message-stream/assistant-message/StepsBlock'
import Avatar from '@/components/workspace/Avatar'
import { resolveAnswer, type AnswerScript } from '@/lib/chat/answers'
import type { AskRequest } from '@/lib/chat/ask'
import type { AssistantMessage as AssistantMessageState } from '@/lib/chat/reducer'
import { parseReply, takeWords } from '@/lib/chat/reply'
import type { ActiveTab } from '@/lib/chat/tabs'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  message: AssistantMessageState
  chat: AnswerScript
  name: string
  photo: string
  initials: string
  activeTab: ActiveTab | null
  suggestions: SuggestionChip[]
  isBusy: boolean
  onOpen: (artifact: ArtifactId) => void
  onCite: (artifact: ArtifactId, anchor: string) => void
  onAsk: (request: AskRequest) => void
}

const AssistantMessage = ({
  message,
  chat,
  name,
  photo,
  initials,
  activeTab,
  suggestions,
  isBusy,
  onOpen,
  onCite,
  onAsk,
}: Props) => {
  const { source, phase, stepsDone, visibleWords } = message
  const answer = useMemo(() => resolveAnswer(source, chat), [source, chat])
  const segments = useMemo(() => parseReply(answer.reply), [answer.reply])
  const isDone = phase === 'done'
  const shown = isDone ? segments : takeWords(segments, visibleWords)

  return (
    <div className="flex gap-3">
      <span className="mt-0.5">
        <Avatar photo={photo} initials={initials} size="chat" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="sr-only">{`${name}: `}</span>
        {answer.steps.length > 0 && (
          <StepsBlock
            steps={answer.steps}
            phase={phase}
            stepsDone={stepsDone}
          />
        )}
        {shown.length > 0 && (
          <ReplyText segments={shown} isStreaming={phase === 'streaming'} />
        )}
        {isDone && source.kind === 'fallback' && (
          <SuggestionChips chips={suggestions} isBusy={isBusy} onAsk={onAsk} />
        )}
        {isDone && answer.artifact && (
          <ArtifactCard
            artifact={answer.artifact}
            isShowing={activeTab === answer.artifact}
            onOpen={onOpen}
          />
        )}
        {isDone && <Citations citations={answer.citations} onCite={onCite} />}
      </div>
    </div>
  )
}

export default React.memo(AssistantMessage)
