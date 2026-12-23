import React, { type Ref } from 'react'
import { ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  CARD_FILE,
  CARD_TITLE,
  FILE_BADGE,
} from '@/components/chat/message-stream/assistant-message/styles'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useArtifactTitle } from '@/hooks/use-artifact-title'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  artifact: ArtifactId
  isShowing: boolean
  onOpen: (artifact: ArtifactId) => void
  ref?: Ref<HTMLButtonElement>
}

const ArtifactCard = ({ artifact, isShowing, onOpen, ref }: Props) => {
  const t = useTranslations()
  const title = useArtifactTitle()

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onOpen(artifact)}
      className="flex w-full items-center gap-3 rounded-xl border border-line bg-card p-3 text-left transition-[color,background-color] duration-(--duration-fast) hover:bg-soft"
    >
      <span aria-hidden className={FILE_BADGE}>
        tsx
      </span>
      <span className="min-w-0 flex-1">
        <span className={CARD_TITLE}>{title(artifact)}</span>
        <span className={CARD_FILE}>{ARTIFACT_FILES[artifact]}</span>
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
