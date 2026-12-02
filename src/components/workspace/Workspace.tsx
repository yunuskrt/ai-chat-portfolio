'use client'

import React, { useMemo, type ReactNode } from 'react'
import Composer from '@/components/chat/Composer'
import MessageStream, {
  type AssistantIdentity,
} from '@/components/chat/MessageStream'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import ChatPane from '@/components/workspace/ChatPane'
import SplitLayout from '@/components/workspace/SplitLayout'
import { useCopilot } from '@/hooks/use-copilot'
import { useOpenArtifact } from '@/hooks/use-open-artifact'
import {
  WorkspaceActionsContext,
  type WorkspaceActions,
} from '@/hooks/use-workspace-actions'
import type { AskRequest } from '@/lib/chat/ask'
import { fallbackChips, listAskNext, listChips } from '@/lib/chat/suggestions'
import type { ResolvedChat } from '@/lib/content/load'

type Props = {
  header: ReactNode
  contextBar: ReactNode
  chat: ResolvedChat
  assistant: AssistantIdentity
  cv: string
  views: CanvasViews
}

const Workspace = ({
  header,
  contextBar,
  chat,
  assistant,
  cv,
  views,
}: Props) => {
  const [{ messages, canvas, isBusy }, actions] = useCopilot()
  const onOpen = useOpenArtifact(actions)
  const chips = useMemo(() => listChips(chat.intents), [chat])
  const suggestions = useMemo(() => fallbackChips(chat.intents), [chat])
  const askNext = useMemo(() => listAskNext(chat.intents), [chat])

  const shortcuts = useMemo<WorkspaceActions>(
    () => ({
      open: onOpen,
      // Asked from inside the sheet, the answer must show in the chat
      ask: (request: AskRequest) => {
        actions.closeSheet()
        actions.ask(request)
      },
      isBusy,
      askNext,
    }),
    [onOpen, actions, isBusy, askNext],
  )

  return (
    <WorkspaceActionsContext value={shortcuts}>
      {header}
      <SplitLayout
        chat={
          <ChatPane
            contextBar={contextBar}
            footer={
              <Composer
                chat={chat}
                chips={chips}
                cv={cv}
                isBusy={isBusy}
                isShortcutOn={canvas.sheet === null}
                onAsk={actions.ask}
              />
            }
          >
            <MessageStream
              messages={messages}
              chat={chat}
              assistant={assistant}
              activeTab={canvas.active}
              suggestions={suggestions}
              isBusy={isBusy}
              onOpen={onOpen}
              onAsk={actions.ask}
            />
          </ChatPane>
        }
        canvas={<Canvas state={canvas} views={views} actions={actions} />}
      />
      <ArtifactSheet
        sheet={canvas.sheet}
        tabs={canvas.tabs}
        views={views}
        onSwitch={actions.openSheet}
        onClose={actions.closeSheet}
      />
    </WorkspaceActionsContext>
  )
}

export default Workspace
