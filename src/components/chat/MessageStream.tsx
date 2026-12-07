'use client'

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocale, useTranslations } from 'next-intl'
import type { SuggestionChip } from '@/components/chat/SuggestionChips'
import AssistantMessage from '@/components/chat/message-stream/AssistantMessage'
import ReplyAnnouncer from '@/components/chat/message-stream/ReplyAnnouncer'
import UserMessage from '@/components/chat/message-stream/UserMessage'
import {
  latestArtifactAnswer,
  resolveAnswer,
  type AnswerScript,
} from '@/lib/chat/answers'
import type { AskRequest } from '@/lib/chat/ask'
import { listCommands, type SlashCommand } from '@/lib/chat/commands'
import type { Message } from '@/lib/chat/reducer'
import { parseReply, toPlainText } from '@/lib/chat/reply'
import { listFollowUps } from '@/lib/chat/suggestions'
import type { ActiveTab } from '@/lib/chat/tabs'
import { getInitials } from '@/lib/content/derived'
import type { ResolvedIntent } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'
import { scrollBehavior } from '@/lib/motion'

export type AssistantIdentity = { name: string; photo: string }

type StreamScript = Omit<AnswerScript, 'intents'> & {
  intents: (AnswerScript['intents'][number] &
    Pick<ResolvedIntent, 'followUps' | 'slash'>)[]
}

type Props = {
  messages: Message[]
  chat: StreamScript
  assistant: AssistantIdentity
  activeTab: ActiveTab | null
  // Artifact views for the chat-only preview; null outside that view
  previews?: Partial<Record<ArtifactId, ReactNode>> | null
  suggestions: SuggestionChip[]
  isBusy: boolean
  onOpen: (artifact: ArtifactId) => void
  onCite: (artifact: ArtifactId, anchor: string) => void
  onAsk: (request: AskRequest) => void
  // Runs a row of the help answer's command list
  onCommand?: (command: SlashCommand) => void
}

// Space kept above a message scrolled to the top of the list
const SCROLL_GAP_PX = 16

const scrollParent = (element: HTMLElement): HTMLElement | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

// Only scrolls down: a reader who scrolled past the question stays put
const scrollToStart = (element: HTMLElement) => {
  const region = scrollParent(element)
  if (!region) return
  const offset =
    element.getBoundingClientRect().top -
    region.getBoundingClientRect().top -
    SCROLL_GAP_PX
  if (offset < 1) return
  region.scrollTo({
    top: region.scrollTop + offset,
    behavior: scrollBehavior(),
  })
}

const lastUserId = (messages: Message[]) =>
  messages.findLast((message) => message.kind === 'user')?.id ?? null

const MessageStream = ({
  messages,
  chat,
  assistant,
  activeTab,
  previews,
  suggestions,
  isBusy,
  onOpen,
  onCite,
  onAsk,
  onCommand,
}: Props) => {
  const locale = useLocale()
  const t = useTranslations('chat.message')
  const listRef = useRef<HTMLDivElement>(null)
  const [doneOnMount] = useState(
    () =>
      new Set(
        messages
          .filter((m) => m.kind === 'assistant' && m.phase === 'done')
          .map((m) => m.id),
      ),
  )
  const initials = useMemo(() => getInitials(assistant.name), [assistant.name])
  const newestUser = lastUserId(messages)
  const latest = previews ? latestArtifactAnswer(messages, chat) : null
  const followUps = useMemo(
    () => listFollowUps(messages, chat.intents),
    [messages, chat],
  )
  const commands = useMemo(
    () => listCommands(chat.intents, locale),
    [chat.intents, locale],
  )

  const pinned = useRef<string | null>(null)

  useEffect(() => {
    pinned.current = newestUser
  }, [newestUser])

  // Follows the growing answer until its question reaches the top
  useEffect(() => {
    const id = pinned.current
    if (!id) return
    const element = listRef.current?.querySelector<HTMLElement>(
      `[data-message-id="${id}"]`,
    )
    if (element) scrollToStart(element)
    const last = messages.at(-1)
    if (last?.kind === 'assistant' && last.phase === 'done') {
      pinned.current = null
    }
  }, [messages])

  const finished = messages.findLast(
    (m) =>
      m.kind === 'assistant' && m.phase === 'done' && !doneOnMount.has(m.id),
  )
  const announcement =
    finished?.kind === 'assistant'
      ? [
          finished.notice ? t('fallbackNotice') : '',
          toPlainText(parseReply(resolveAnswer(finished, chat).reply)),
        ]
          .filter(Boolean)
          .join(' ')
      : ''

  return (
    <div ref={listRef} className="flex flex-col gap-6 px-4 py-5 @split:px-5">
      {messages.map((message) =>
        message.kind === 'user' ? (
          <UserMessage key={message.id} id={message.id} text={message.text} />
        ) : (
          <AssistantMessage
            key={message.id}
            message={message}
            chat={chat}
            name={assistant.name}
            photo={assistant.photo}
            initials={initials}
            activeTab={activeTab}
            preview={
              latest?.id === message.id
                ? previews?.[latest.artifact]
                : undefined
            }
            suggestions={suggestions}
            followUps={
              followUps?.messageId === message.id ? followUps.chips : undefined
            }
            commands={commands}
            isBusy={isBusy}
            onOpen={onOpen}
            onCite={onCite}
            onAsk={onAsk}
            onCommand={onCommand}
          />
        ),
      )}
      <ReplyAnnouncer id={finished?.id ?? null} text={announcement} />
    </div>
  )
}

export default MessageStream
