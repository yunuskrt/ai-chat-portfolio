import React, { useMemo } from 'react'
import { useTranslations } from 'next-intl'
import SuggestionChips, {
  type SuggestionChip,
} from '@/components/chat/SuggestionChips'
import Citations from '@/components/chat/message-stream/assistant-message/Citations'
import CommandList from '@/components/chat/message-stream/assistant-message/CommandList'
import ReplyText from '@/components/chat/message-stream/assistant-message/ReplyText'
import SeeMore from '@/components/chat/message-stream/assistant-message/SeeMore'
import StepsBlock from '@/components/chat/message-stream/assistant-message/StepsBlock'
import Avatar from '@/components/workspace/Avatar'
import { resolveAnswer, type AnswerScript } from '@/lib/chat/answers'
import type { AskRequest } from '@/lib/chat/ask'
import type { SlashCommand } from '@/lib/chat/commands'
import type { AssistantMessage as AssistantMessageState } from '@/lib/chat/reducer'
import { parseReply, takeWords } from '@/lib/chat/reply'
import type { ItemNames } from '@/lib/content/anchors'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  message: AssistantMessageState
  chat: AnswerScript
  name: string
  photo: string
  initials: string
  itemNames: ItemNames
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
  itemNames,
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

  // An answer about one item opens its artifact at that item
  const openAnswer = (artifact: ArtifactId) => {
    if (answer.focus) onCite(artifact, answer.focus)
    else onOpen(artifact)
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
        {isDone && answer.artifact && (
          <div className="flex flex-wrap items-center gap-2">
            <SeeMore artifact={answer.artifact} onOpen={openAnswer} />
            <Citations
              citations={answer.citations}
              itemNames={itemNames}
              onCite={onCite}
            />
          </div>
        )}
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
