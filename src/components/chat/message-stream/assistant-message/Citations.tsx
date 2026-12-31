import React from 'react'
import { useTranslations } from 'next-intl'
import type { Citation } from '@/lib/chat/answers'
import { isSectionAnchor, type ItemNames } from '@/lib/content/anchors'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  citations: Citation[]
  itemNames: ItemNames
  onCite: (artifact: ArtifactId, anchor: string) => void
}

const Citations = ({ citations, itemNames, onCite }: Props) => {
  const t = useTranslations('chat')

  if (citations.length === 0) return null

  const label = ({ artifact, anchor }: Citation) =>
    itemNames[artifact]?.[anchor] ??
    (isSectionAnchor(anchor) ? t(`anchors.${anchor}`) : anchor)

  return (
    <ul aria-label={t('message.sources')} className="contents">
      {citations.map((citation) => (
        <li
          key={`${citation.artifact}#${citation.anchor}`}
          className="max-w-full"
        >
          <button
            type="button"
            onClick={(event) => {
              // Safari focuses no tapped button, and the sheet returns here
              event.currentTarget.focus()
              onCite(citation.artifact, citation.anchor)
            }}
            className="block h-8 max-w-full truncate rounded-xs border border-line bg-pane px-2.5 text-sm text-muted transition-[color,background-color] duration-(--duration-fast) hover:bg-soft hover:text-ink pointer-coarse:h-11"
          >
            {label(citation)}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default Citations
