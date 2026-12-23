'use client'

import React, { useId, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { FileCode2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  CARD_FILE,
  CARD_TITLE,
  FILE_BADGE,
} from '@/components/chat/message-stream/assistant-message/styles'
import { Button, ButtonLabel } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useArtifactTitle } from '@/hooks/use-artifact-title'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'
import { scrollBehavior } from '@/lib/motion'

type Props = {
  artifact: ArtifactId
  view: ReactNode
  onOpen: (artifact: ArtifactId) => void
}

// Chat-only view: the latest artifact reads inline, clipped until expanded
const ArtifactPreview = ({ artifact, view, onOpen }: Props) => {
  const t = useTranslations()
  const title = useArtifactTitle()
  const bodyId = useId()
  const head = useRef<HTMLDivElement>(null)
  const [isExpanded, setExpanded] = useState(false)
  const file = ARTIFACT_FILES[artifact]

  // Collapses first, so the scroll aims at the head's final position
  const toggle = () => {
    if (!isExpanded) return setExpanded(true)
    flushSync(() => setExpanded(false))
    head.current?.scrollIntoView({
      block: 'nearest',
      behavior: scrollBehavior(),
    })
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div
        ref={head}
        className="flex items-center gap-3 border-b border-line p-3"
      >
        <span aria-hidden className={FILE_BADGE}>
          tsx
        </span>
        <div className="min-w-0 flex-1">
          <h2 className={CARD_TITLE}>{title(artifact)}</h2>
          <span className={CARD_FILE}>
            {`${file} · ${t('chat.card.preview')}`}
          </span>
        </div>
        <Button
          variant="secondary"
          onClick={() => onOpen(artifact)}
          className="max-w-1/2 shrink-0"
        >
          <FileCode2
            aria-hidden
            className="size-4"
            strokeWidth={ICON_STROKE_WIDTH}
          />
          <ButtonLabel>{t('chat.card.openInArtifactView')}</ButtonLabel>
        </Button>
      </div>
      <div className="relative bg-ground">
        <div
          id={bodyId}
          inert={!isExpanded}
          className={`flex flex-col gap-4 p-4 ${
            isExpanded ? '' : 'max-h-(--preview-height) overflow-hidden'
          }`}
        >
          {view}
        </div>
        {!isExpanded && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-card"
          />
        )}
      </div>
      <div className="flex justify-center border-t border-line p-3">
        <Button
          variant="secondary"
          aria-expanded={isExpanded}
          aria-controls={bodyId}
          onClick={toggle}
          className="rounded-full"
        >
          <ButtonLabel>
            {isExpanded
              ? t('chat.card.showLess')
              : t.rich('chat.card.showAll', {
                  file,
                  code: (chunks) => (
                    <code className="font-mono text-sm">{chunks}</code>
                  ),
                })}
          </ButtonLabel>
        </Button>
      </div>
    </div>
  )
}

export default ArtifactPreview
