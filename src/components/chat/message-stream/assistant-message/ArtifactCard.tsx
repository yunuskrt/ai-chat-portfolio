import React from 'react'
import { ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  artifact: ArtifactId
  isShowing: boolean
  onOpen: (artifact: ArtifactId) => void
}

const ArtifactCard = ({ artifact, isShowing, onOpen }: Props) => {
  const t = useTranslations()

  return (
    <button
      type="button"
      onClick={() => onOpen(artifact)}
      className="flex w-full items-center gap-3 rounded-xl border border-line bg-card p-3 text-left transition-[color,background-color] duration-(--duration-fast) hover:bg-soft"
    >
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-soft font-mono text-xs text-accent-text"
      >
        tsx
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-ui font-semibold text-ink">
          {t(`workspace.artifacts.${artifact}`)}
        </span>
        <span className="block truncate font-mono text-xs text-muted">
          {ARTIFACT_FILES[artifact]}
        </span>
      </span>
      <span className="shrink-0 text-ui font-medium">
        <span className="inline-flex items-center gap-1 text-accent-text @split:hidden">
          {t('chat.card.open')}
          <ArrowUp aria-hidden size={14} strokeWidth={ICON_STROKE_WIDTH} />
        </span>
        {isShowing ? (
          <span className="hidden items-center gap-1.5 text-accent-text @split:inline-flex">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            {t('chat.card.showing')}
          </span>
        ) : (
          <span className="hidden text-ink @split:inline">
            {t('chat.card.view')}
          </span>
        )}
      </span>
    </button>
  )
}

export default ArtifactCard
