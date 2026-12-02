'use client'

import React, { type ReactNode } from 'react'
import MessageStream, {
  type AssistantIdentity,
} from '@/components/chat/MessageStream'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import ChatPane from '@/components/workspace/ChatPane'
import SplitLayout from '@/components/workspace/SplitLayout'
import { useCopilot } from '@/hooks/use-copilot'
import { useOpenArtifact } from '@/hooks/use-open-artifact'
import type { AnswerScript } from '@/lib/chat/answers'

type Props = {
  contextBar: ReactNode
  chat: AnswerScript
  assistant: AssistantIdentity
  views: CanvasViews
}

const Workspace = ({ contextBar, chat, assistant, views }: Props) => {
  const [{ messages, canvas }, actions] = useCopilot()
  const onOpen = useOpenArtifact(actions)

  return (
    <>
      <SplitLayout
        chat={
          <ChatPane contextBar={contextBar}>
            <MessageStream
              messages={messages}
              chat={chat}
              assistant={assistant}
              activeTab={canvas.active}
              onOpen={onOpen}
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
