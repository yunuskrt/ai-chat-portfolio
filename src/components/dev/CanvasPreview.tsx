'use client'

import React, { useMemo } from 'react'
import MessageStream, {
  type AssistantIdentity,
} from '@/components/chat/MessageStream'
import { Button } from '@/components/ui/button'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import { useCopilot } from '@/hooks/use-copilot'
import { useOpenArtifact } from '@/hooks/use-open-artifact'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import { askForFallback, askForIntent, type AskRequest } from '@/lib/chat/ask'
import { fallbackChips } from '@/lib/chat/suggestions'
import type { ItemNames } from '@/lib/content/anchors'
import type { ResolvedChat } from '@/lib/content/load'
import { ARTIFACT_IDS } from '@/lib/content/schemas'

const FILLER_BLOCKS: Record<(typeof ARTIFACT_IDS)[number], number> = {
  summary: 3,
  projects: 12,
  experience: 8,
  credentials: 4,
  contact: 1,
  everything: 24,
}

const FILLER_VIEWS: CanvasViews = Object.fromEntries(
  ARTIFACT_IDS.map((id) => [
    id,
    Array.from({ length: FILLER_BLOCKS[id] }, (_, i) => (
      <div
        key={i}
        className="rounded-xl border border-line bg-card p-5 text-sm text-muted"
      >
        {ARTIFACT_FILES[id]} · filler block {i + 1}
      </div>
    )),
  ]),
)

const FALLBACK_ASK = 'What is the weather?'

const toAsks = (
  chat: ResolvedChat,
): { label: string; request: AskRequest }[] => [
  ...chat.intents.map((intent) => ({
    label: `ask ${intent.id}`,
    request: askForIntent(
      intent.slash ?? intent.chipLabel ?? intent.id,
      intent,
    ),
  })),
  {
    label: 'ask fallback',
    request: askForFallback(FALLBACK_ASK, chat.fallback),
  },
]

type CanvasPreviewProps = {
  views?: CanvasViews
  chat: ResolvedChat
  itemNames: ItemNames
  assistant: AssistantIdentity
}

export const CanvasPreview = ({
  views: realViews,
  chat,
  itemNames,
  assistant,
}: CanvasPreviewProps) => {
  const [state, actions] = useCopilot(chat)
  const { canvas } = state
  const views = { ...FILLER_VIEWS, ...realViews }
  const asks = toAsks(chat)
  const onOpen = useOpenArtifact(actions)
  const suggestions = useMemo(() => fallbackChips(chat.intents), [chat])

  const closeAll = () => canvas.tabs.forEach((id) => actions.close(id))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {ARTIFACT_IDS.map((id) => (
          <Button
            key={id}
            variant="secondary"
            className="font-mono font-normal"
            onClick={() => actions.open(id)}
          >
            open {ARTIFACT_FILES[id]}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {ARTIFACT_IDS.map((id) => (
          <Button
            key={id}
            variant="ghost"
            className="font-mono font-normal"
            onClick={() => actions.openSheet(id)}
          >
            sheet {ARTIFACT_FILES[id]}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {asks.map(({ label, request }) => (
          <Button
            key={label}
            variant="secondary"
            className="font-mono font-normal"
            disabled={state.isBusy}
            onClick={() => actions.ask(request)}
          >
            {label}
          </Button>
        ))}
        <Button variant="ghost" onClick={closeAll}>
          Close all
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-md bg-soft p-3 font-mono text-xs text-muted">
        {JSON.stringify(state)}
      </pre>
      <div className="@container flex h-160 w-full overflow-hidden rounded-xl border border-line">
        <div className="w-96 shrink-0 overflow-y-auto overscroll-contain border-r border-line bg-pane">
          <MessageStream
            messages={state.messages}
            chat={chat}
            assistant={assistant}
            itemNames={itemNames}
            suggestions={suggestions}
            isBusy={state.isBusy}
            onOpen={onOpen}
            onCite={onOpen}
            onAsk={actions.ask}
          />
        </div>
        <Canvas state={canvas} views={views} actions={actions} />
      </div>
      <ArtifactSheet
        sheet={canvas.sheet}
        tabs={canvas.tabs}
        views={views}
        onSwitch={actions.openSheet}
        onClose={actions.closeSheet}
      />
    </div>
  )
}
