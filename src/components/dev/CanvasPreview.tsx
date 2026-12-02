'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import { useCopilot, type AskRequest } from '@/hooks/use-copilot'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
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

const PROJECTS_SOURCE = {
  kind: 'intent',
  intentId: 'projects',
  artifact: 'projects',
} as const

const SAMPLE_ASKS: { label: string; request: AskRequest }[] = [
  {
    label: 'ask projects',
    request: {
      text: 'Show me your projects',
      source: PROJECTS_SOURCE,
      stepCount: 3,
      wordCount: 40,
    },
  },
  {
    label: 'ask long',
    request: {
      text: 'Tell me everything about your projects',
      source: PROJECTS_SOURCE,
      stepCount: 3,
      wordCount: 150,
    },
  },
  {
    label: 'ask fallback',
    request: {
      text: 'What is the weather?',
      source: { kind: 'fallback' },
      stepCount: 0,
      wordCount: 24,
    },
  },
]

type CanvasPreviewProps = { views?: CanvasViews }

export const CanvasPreview = ({ views: realViews }: CanvasPreviewProps) => {
  const [state, actions] = useCopilot()
  const { canvas } = state
  const views = { ...FILLER_VIEWS, ...realViews }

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
        {SAMPLE_ASKS.map(({ label, request }) => (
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
      <div className="flex h-160 w-full max-w-192 overflow-hidden rounded-xl border border-line">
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
