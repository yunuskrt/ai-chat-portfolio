import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useViewName } from '@/hooks/use-view-name'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  artifact: ArtifactId
  onOpen: (artifact: ArtifactId) => void
}

const SeeMore = ({ artifact, onOpen }: Props) => {
  const t = useTranslations()
  const viewName = useViewName()

  return (
    <button
      type="button"
      onClick={(event) => {
        // Safari focuses no tapped button, and the sheet returns here
        event.currentTarget.focus()
        onOpen(artifact)
      }}
      className="mr-1 inline-flex min-h-8.5 items-center gap-1 rounded-sm text-left text-sm font-medium text-accent-text underline-offset-4 transition-[color,background-color] duration-(--duration-fast) hover:underline pointer-coarse:min-h-11"
    >
      <ArrowUpRight
        aria-hidden
        size={14}
        strokeWidth={ICON_STROKE_WIDTH}
        className="shrink-0"
      />
      {artifact === 'everything'
        ? t('workspace.header.showEverything')
        : t('chat.answer.seeMore', { title: viewName(artifact) })}
    </button>
  )
}

export default SeeMore
