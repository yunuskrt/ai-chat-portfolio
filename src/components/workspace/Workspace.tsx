'use client'

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { useTranslations } from 'next-intl'
import Composer from '@/components/chat/Composer'
import FloatingComposer from '@/components/chat/FloatingComposer'
import MessageStream, {
  type AssistantIdentity,
} from '@/components/chat/MessageStream'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import ChatPane from '@/components/workspace/ChatPane'
import { chatViewSelector } from '@/components/workspace/shared'
import SplitLayout, {
  CANVAS_SLOT_ID,
  CHAT_SLOT_ID,
} from '@/components/workspace/SplitLayout'
import type { AnchorJump } from '@/hooks/use-anchor-jump'
import { useAnswerFocus } from '@/hooks/use-answer-focus'
import { CredentialsStateContext } from '@/hooks/use-artifact-title'
import { useCopilot } from '@/hooks/use-copilot'
import { useHashArtifact } from '@/hooks/use-hash-artifact'
import { useIsSplit } from '@/hooks/use-is-split'
import { useOpenArtifact } from '@/hooks/use-open-artifact'
import { usePageFocus } from '@/hooks/use-page-focus'
import { useRunCommand } from '@/hooks/use-run-command'
import { useSplit } from '@/hooks/use-split'
import { useViewShortcut } from '@/hooks/use-view-shortcut'
import {
  WorkspaceActionsContext,
  type WorkspaceActions,
} from '@/hooks/use-workspace-actions'
import type { AskRequest } from '@/lib/chat/ask'
import { fallbackChips, listAskNext, listChips } from '@/lib/chat/suggestions'
import type { CredentialsState } from '@/lib/content/derived'
import type { ResolvedChat } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'
import type { SplitPane } from '@/lib/layout/split'
import { isPaneOn, toggleView } from '@/lib/layout/view'

type Props = {
  header: ReactNode
  chat: ResolvedChat
  assistant: AssistantIdentity
  cv: string
  views: CanvasViews
  available: ArtifactId[]
  credentials: CredentialsState
}

const Workspace = ({
  header,
  chat,
  assistant,
  cv,
  views,
  available,
  credentials,
}: Props) => {
  const t = useTranslations('workspace')
  const [{ messages, canvas, isBusy }, actions] = useCopilot(chat)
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
  // Committed first, as the button that takes focus may mount with the view
  const onToggleView = useCallback(
    (pane: SplitPane) => {
      const next = toggleView(view, pane)
      const focused = document.activeElement
      if (next === 'both' && focused === floatingInput.current)
        return openChatFromCanvas()
      const isIn = (slotId: string) =>
        document.getElementById(slotId)?.contains(focused) ?? false
      const wasInChat = isIn(CHAT_SLOT_ID)
      const wasInCanvas = isIn(CANVAS_SLOT_ID)
      const wasShowButton = focused?.matches(chatViewSelector('show')) ?? false
      flushSync(() => setView(next))
      if (!isPaneOn(next, 'chat') && wasInChat)
        document.querySelector<HTMLElement>(chatViewSelector('show'))?.focus()
      else if (!isPaneOn(next, 'canvas') && wasInCanvas)
        composerInput.current?.focus()
      else if (wasShowButton)
        document.querySelector<HTMLElement>(chatViewSelector('hide'))?.focus()
    },
    [setView, view, openChatFromCanvas],
  )
  useViewShortcut(isSplit && canvas.sheet === null, onToggleView)
  const chips = useMemo(() => listChips(chat.intents), [chat])
  const suggestions = useMemo(() => fallbackChips(chat.intents), [chat])
  const askNext = useMemo(() => listAskNext(chat.intents), [chat])
  const runCommand = useRunCommand({ chat, cv, isBusy, onAsk: actions.ask })
  const [jump, setJump] = useState<AnchorJump | null>(null)
  const askFromCanvas = useCallback(
    (request: AskRequest) => {
      openChatFromCanvas()
      actions.ask(request)
    },
    [openChatFromCanvas, actions],
  )
  const askModelFromCanvas = useCallback(
    (text: string) => {
      openChatFromCanvas()
      actions.askModel(text)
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
          onAskModel={askModelFromCanvas}
          onOpenChat={openChatFromCanvas}
        />
      ),
    [
      hasFloating,
      chat,
      cv,
      isBusy,
      askFromCanvas,
      askModelFromCanvas,
      openChatFromCanvas,
    ],
  )

  useHashArtifact(available, onOpen)
  usePageFocus()

  const jumpTo = useCallback(
    (artifact: ArtifactId, anchor: string) =>
      setJump((last) => ({ artifact, anchor, seq: (last?.seq ?? 0) + 1 })),
    [],
  )
  const onCite = useCallback(
    (artifact: ArtifactId, anchor: string) => {
      onOpen(artifact)
      jumpTo(artifact, anchor)
    },
    [onOpen, jumpTo],
  )
  useAnswerFocus(messages, isSplit && isPaneOn(view, 'canvas'), jumpTo)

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
      toggleView: onToggleView,
    }),
    [onOpen, actions, reopenPane, isBusy, askNext, onToggleView],
  )

  return (
    <WorkspaceActionsContext value={shortcuts}>
      <CredentialsStateContext value={credentials}>
        {header}
        <SplitLayout
          chat={
            <ChatPane
              footer={
                <Composer
                  chat={chat}
                  chips={chips}
                  cv={cv}
                  isBusy={isBusy}
                  isShortcutOn={canvas.sheet === null && !hasFloating}
                  inputRef={composerInput}
                  onAsk={actions.ask}
                  onAskModel={actions.askModel}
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
                onCommand={runCommand}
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
              isChatHidden={isSplit && view === 'artifact'}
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
        {/* Every section in the server HTML, for crawlers and for JS off */}
        <main className="@container/column mx-auto hidden w-full max-w-reading flex-col gap-4 px-4 py-6 @split:px-8 @split:py-7 no-js:flex">
          <p className="text-base text-muted">{t('noScript')}</p>
          {views.everything}
        </main>
      </CredentialsStateContext>
    </WorkspaceActionsContext>
  )
}

export default Workspace
