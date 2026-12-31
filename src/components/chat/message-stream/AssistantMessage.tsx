import React, { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import SuggestionChips, {
  type SuggestionChip,
} from '@/components/chat/SuggestionChips'
import ArtifactCard from '@/components/chat/message-stream/assistant-message/ArtifactCard'
import ArtifactPreview from '@/components/chat/message-stream/assistant-message/ArtifactPreview'
import Citations from '@/components/chat/message-stream/assistant-message/Citations'
import CommandList from '@/components/chat/message-stream/assistant-message/CommandList'
import ReplyText from '@/components/chat/message-stream/assistant-message/ReplyText'
import StepsBlock from '@/components/chat/message-stream/assistant-message/StepsBlock'
import Avatar from '@/components/workspace/Avatar'
import { resolveAnswer, type AnswerScript } from '@/lib/chat/answers'
import type { AskRequest } from '@/lib/chat/ask'
import type { SlashCommand } from '@/lib/chat/commands'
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
  // Set only on the latest artifact answer in chat-only view
  preview?: ReactNode
  suggestions: SuggestionChip[]
  // Set only on the newest finished answer that still has follow-ups
  followUps?: SuggestionChip[]
  // Listed under a help answer; without a runner the list is left out
  commands: SlashCommand[]
  isBusy: boolean
  onOpen: (artifact: ArtifactId) => void
  onCite: (artifact: ArtifactId, anchor: string) => void
  onAsk: (request: AskRequest) => void
  onCommand?: (command: SlashCommand) => void
}

const AssistantMessage = ({
  message,
  chat,
  name,
  photo,
  initials,
  activeTab,
  preview,
  suggestions,
  followUps,
  commands,
  isBusy,
  onOpen,
  onCite,
  onAsk,
  onCommand,
}: Props) => {
  const t = useTranslations('chat')
  const { source, phase, stepsDone, visibleWords, generated, notice } = message
  const answer = useMemo(
    () => resolveAnswer({ source, generated }, chat),
    [source, generated, chat],
  )
  const segments = useMemo(() => parseReply(answer.reply), [answer.reply])
  const isDone = phase === 'done'
  const card = useRef<HTMLButtonElement>(null)
  const isOpeningFromPreview = useRef(false)

  // The preview unmounts once the canvas shows, so its card takes focus
  useEffect(() => {
    if (preview || !isOpeningFromPreview.current) return
    isOpeningFromPreview.current = false
    card.current?.focus()
  }, [preview])

  // An answer about one item opens its artifact at that item
  const openAnswer = (artifact: ArtifactId) => {
    if (answer.focus) onCite(artifact, answer.focus)
    else onOpen(artifact)
  }
  const openFromPreview = (artifact: ArtifactId) => {
    isOpeningFromPreview.current = true
    openAnswer(artifact)
  }
  // A model reply shows every character received; prewritten ones by word
  const shown =
    isDone || generated ? segments : takeWords(segments, visibleWords)
  const hasSteps =
    answer.steps.length > 0 || (generated !== undefined && phase === 'steps')

  return (
    <div className="flex gap-3">
      <span className="mt-0.5">
        <Avatar photo={photo} initials={initials} size="chat" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="sr-only">{`${name}: `}</span>
        {notice && (
          <p className="text-xs text-muted">{t('message.fallbackNotice')}</p>
        )}
        {hasSteps && (
          <StepsBlock
            steps={answer.steps}
            phase={phase}
            stepsDone={stepsDone}
            live={generated}
          />
        )}
        {shown.length > 0 && (
          <ReplyText segments={shown} isStreaming={phase === 'streaming'} />
        )}
        {isDone && source.kind === 'help' && onCommand && (
          <CommandList commands={commands} isBusy={isBusy} onRun={onCommand} />
        )}
        {isDone && source.kind === 'fallback' && (
          <SuggestionChips chips={suggestions} isBusy={isBusy} onAsk={onAsk} />
        )}
        {isDone &&
          answer.artifact &&
          (preview ? (
            <ArtifactPreview
              artifact={answer.artifact}
              view={preview}
              onOpen={openFromPreview}
            />
          ) : (
            <ArtifactCard
              ref={card}
              artifact={answer.artifact}
              isShowing={activeTab === answer.artifact}
              onOpen={openAnswer}
            />
          ))}
        {isDone && <Citations citations={answer.citations} onCite={onCite} />}
        {isDone && followUps && (
          <SuggestionChips
            chips={followUps}
            isBusy={isBusy}
            onAsk={onAsk}
            label={t('followUps.label')}
            isWide
          />
        )}
      </div>
    </div>
  )
}

export default React.memo(AssistantMessage)
