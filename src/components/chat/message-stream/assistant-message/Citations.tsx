import React from 'react'
import { useTranslations } from 'next-intl'
import type { Citation } from '@/lib/chat/answers'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  citations: Citation[]
  onCite: (artifact: ArtifactId, anchor: string) => void
}

const Citations = ({ citations, onCite }: Props) => {
  const t = useTranslations('chat.message')

  if (citations.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span aria-hidden className="text-sm text-muted">
        {t('sources')}
      </span>
      <ul aria-label={t('sources')} className="contents">
        {citations.map(({ artifact, anchor }) => (
          <li key={`${artifact}#${anchor}`}>
            <button
              type="button"
              onClick={() => onCite(artifact, anchor)}
              className="h-8 rounded-xs border border-line bg-pane px-2.5 font-mono text-xs text-muted transition-[color,background-color] duration-(--duration-fast) hover:bg-soft hover:text-ink pointer-coarse:h-11"
            >
              {`${ARTIFACT_FILES[artifact]}#${anchor}`}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Citations
