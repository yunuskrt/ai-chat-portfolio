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
import { fallbackChips, listChips } from '@/lib/chat/suggestions'
import type { ResolvedChat } from '@/lib/content/load'

type Props = {
  contextBar: ReactNode
  chat: ResolvedChat
  assistant: AssistantIdentity
  cv: string
  views: CanvasViews
}

const Workspace = ({ contextBar, chat, assistant, cv, views }: Props) => {
  const [{ messages, canvas, isBusy }, actions] = useCopilot()
  const onOpen = useOpenArtifact(actions)
  const chips = useMemo(() => listChips(chat.intents), [chat])
  const suggestions = useMemo(() => fallbackChips(chat.intents), [chat])

  return (
    <>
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
    </>
  )
}

export default Workspace
