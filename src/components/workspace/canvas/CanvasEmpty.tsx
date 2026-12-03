import React from 'react'
import { File } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  seen: ArtifactId[]
  firstId: string
  onReopen: (id: ArtifactId) => void
}

const CanvasEmpty = ({ seen, firstId, onReopen }: Props) => {
  const t = useTranslations('workspace.canvas.empty')

  return (
    <div className="flex flex-col items-start pt-12">
      <span className="grid size-10 place-items-center rounded-lg border border-line bg-card text-muted">
        <File aria-hidden size={18} strokeWidth={ICON_STROKE_WIDTH} />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight">
        {t('title')}
      </h2>
      <p className="mt-2 text-base text-muted">
        {t(seen.length > 0 ? 'body' : 'bodyFirst')}
      </p>
      {seen.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {seen.map((id, index) => (
            <Button
              key={id}
              id={index === 0 ? firstId : undefined}
              variant="secondary"
              className="font-mono font-normal"
              onClick={() => onReopen(id)}
            >
              {ARTIFACT_FILES[id]}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

export default CanvasEmpty
