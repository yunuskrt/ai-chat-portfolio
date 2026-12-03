'use client'

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import Composer from '@/components/chat/Composer'
import FloatingComposer from '@/components/chat/FloatingComposer'
import MessageStream, {
  type AssistantIdentity,
} from '@/components/chat/MessageStream'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import ChatPane from '@/components/workspace/ChatPane'
import { viewToggleSelector } from '@/components/workspace/shared'
import SplitLayout, {
  CANVAS_SLOT_ID,
  CHAT_SLOT_ID,
} from '@/components/workspace/SplitLayout'
import type { AnchorJump } from '@/hooks/use-anchor-jump'
import { useCopilot } from '@/hooks/use-copilot'
import { useHashArtifact } from '@/hooks/use-hash-artifact'
import { useIsSplit } from '@/hooks/use-is-split'
import { useOpenArtifact } from '@/hooks/use-open-artifact'
import { useSplit } from '@/hooks/use-split'
import { useViewShortcut } from '@/hooks/use-view-shortcut'
import {
  WorkspaceActionsContext,
  type WorkspaceActions,
} from '@/hooks/use-workspace-actions'
import type { AskRequest } from '@/lib/chat/ask'
import { fallbackChips, listAskNext, listChips } from '@/lib/chat/suggestions'
import type { ResolvedChat } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'
import type { SplitPane } from '@/lib/layout/split'
import { isPaneOn, toggleView } from '@/lib/layout/view'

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
  const {
    split,
    view,
    motion,
    commit: setSplit,
    reopenPane,
    setView,
  } = useSplit()
  const isSplit = useIsSplit()
  const openArtifact = useOpenArtifact(actions)
  // An explicit open shows a canvas the visitor collapsed
  const onOpen = useCallback(
    (artifact: ArtifactId) => {
      reopenPane('canvas')
      openArtifact(artifact)
    },
    [reopenPane, openArtifact],
  )
  // Committed before focus, as a hidden chat can't take it
  const revealChat = useCallback(
    () => flushSync(() => reopenPane('chat')),
    [reopenPane],
  )
  const composerInput = useRef<HTMLInputElement>(null)
  const floatingInput = useRef<HTMLInputElement>(null)
  const hasFloating = isSplit && view === 'artifact'
  // The floating composer unmounts with the view, so focus moves to the chat
  const openChatFromCanvas = useCallback(() => {
    flushSync(() => setView('both'))
    composerInput.current?.focus()
  }, [setView])
  const onToggleView = useCallback(
    (pane: SplitPane) => setView(toggleView(view, pane)),
    [setView, view],
  )
  // Focus inside a pane being hidden moves to that pane's toggle button
  const onViewShortcut = useCallback(
    (pane: SplitPane) => {
      const next = toggleView(view, pane)
      if (next === 'both' && document.activeElement === floatingInput.current)
        return openChatFromCanvas()
      const slot = document.getElementById(
        pane === 'chat' ? CHAT_SLOT_ID : CANVAS_SLOT_ID,
      )
      if (!isPaneOn(next, pane) && slot?.contains(document.activeElement))
        document.querySelector<HTMLElement>(viewToggleSelector(pane))?.focus()
      setView(next)
    },
    [setView, view, openChatFromCanvas],
  )
  useViewShortcut(isSplit && canvas.sheet === null, onViewShortcut)
  const chips = useMemo(() => listChips(chat.intents), [chat])
  const suggestions = useMemo(() => fallbackChips(chat.intents), [chat])
  const askNext = useMemo(() => listAskNext(chat.intents), [chat])
  const [jump, setJump] = useState<AnchorJump | null>(null)
  const askFromCanvas = useCallback(
    (request: AskRequest) => {
      openChatFromCanvas()
      actions.ask(request)
    },
    [openChatFromCanvas, actions],
  )
  const floatingComposer = useMemo(
    () =>
      hasFloating && (
        <FloatingComposer
          chat={chat}
          cv={cv}
          isBusy={isBusy}
          inputRef={floatingInput}
          onAsk={askFromCanvas}
          onOpenChat={openChatFromCanvas}
        />
      ),
    [hasFloating, chat, cv, isBusy, askFromCanvas, openChatFromCanvas],
  )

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
      // Asked from the sheet or canvas, the answer must show in the chat
      ask: (request: AskRequest) => {
        actions.closeSheet()
        reopenPane('chat')
        actions.ask(request)
      },
      isBusy,
      askNext,
      view,
      toggleView: onToggleView,
    }),
    [onOpen, actions, reopenPane, isBusy, askNext, view, onToggleView],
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
                isShortcutOn={canvas.sheet === null && !hasFloating}
                inputRef={composerInput}
                onAsk={actions.ask}
                onReveal={revealChat}
              />
            }
          >
            <MessageStream
              messages={messages}
              chat={chat}
              assistant={assistant}
              // A collapsed canvas shows nothing, so no card says "Showing"
              activeTab={split.collapsed === 'canvas' ? null : canvas.active}
              previews={isSplit && view === 'chat' ? views : null}
              suggestions={suggestions}
              isBusy={isBusy}
              onOpen={onOpen}
              onCite={onCite}
              onAsk={actions.ask}
            />
          </ChatPane>
        }
        canvas={
          <Canvas
            state={canvas}
            views={views}
            actions={actions}
            jump={jump}
            isWide={view === 'artifact'}
            footer={floatingComposer}
          />
        }
        split={split}
        motion={motion}
        onSplit={setSplit}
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
