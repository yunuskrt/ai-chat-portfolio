'use client'

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Composer from '@/components/chat/Composer'
import MessageStream, {
  type AssistantIdentity,
} from '@/components/chat/MessageStream'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import ChatPane from '@/components/workspace/ChatPane'
import SplitLayout from '@/components/workspace/SplitLayout'
import type { AnchorJump } from '@/hooks/use-anchor-jump'
import { useCopilot } from '@/hooks/use-copilot'
import { useHashArtifact } from '@/hooks/use-hash-artifact'
import { useOpenArtifact } from '@/hooks/use-open-artifact'
import {
  WorkspaceActionsContext,
  type WorkspaceActions,
} from '@/hooks/use-workspace-actions'
import type { AskRequest } from '@/lib/chat/ask'
import { fallbackChips, listAskNext, listChips } from '@/lib/chat/suggestions'
import type { ResolvedChat } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  header: ReactNode
  contextBar: ReactNode
  chat: ResolvedChat
  assistant: AssistantIdentity
  cv: string
  views: CanvasViews
  available: ArtifactId[]
}

const Workspace = ({
  header,
  contextBar,
  chat,
  assistant,
  cv,
  views,
  available,
}: Props) => {
  const [{ messages, canvas, isBusy }, actions] = useCopilot()
  const onOpen = useOpenArtifact(actions)
  const chips = useMemo(() => listChips(chat.intents), [chat])
  const suggestions = useMemo(() => fallbackChips(chat.intents), [chat])
  const askNext = useMemo(() => listAskNext(chat.intents), [chat])
  const [jump, setJump] = useState<AnchorJump | null>(null)
  const composerInput = useRef<HTMLInputElement>(null)

  useHashArtifact(available, onOpen)

  const onCite = useCallback(
    (artifact: ArtifactId, anchor: string) => {
      onOpen(artifact)
      setJump((last) => ({ artifact, anchor, seq: (last?.seq ?? 0) + 1 }))
    },
    [onOpen],
  )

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
                inputRef={composerInput}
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
              onCite={onCite}
              onAsk={actions.ask}
            />
          </ChatPane>
        }
        canvas={
          <Canvas state={canvas} views={views} actions={actions} jump={jump} />
        }
      />
      <ArtifactSheet
        sheet={canvas.sheet}
        tabs={canvas.tabs}
        views={views}
        onSwitch={actions.openSheet}
        onClose={actions.closeSheet}
        jump={jump}
        fallbackFocus={composerInput}
      />
    </WorkspaceActionsContext>
  )
}

export default Workspace
