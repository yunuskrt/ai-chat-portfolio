import React from 'react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel } from '@/components/ui/button'
import { useArtifactTitle } from '@/hooks/use-artifact-title'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import { GENERATING_TAB, type ActiveTab } from '@/lib/chat/tabs'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  active: ActiveTab
  generating: ArtifactId | null
  onShowEverything: () => void
}

const CanvasHeader = ({ active, generating, onShowEverything }: Props) => {
  const t = useTranslations('workspace')
  const title = useArtifactTitle()
  const isGenerating = active === GENERATING_TAB

  return (
    <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-pane px-5">
      {isGenerating ? (
        <>
          <h2 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight">
            {generating &&
              t('canvas.building', { file: ARTIFACT_FILES[generating] })}
          </h2>
          <span className="shrink-0 font-mono text-xs text-accent-text">
            {t('canvas.streaming')}
          </span>
        </>
      ) : (
        <>
          <div className="flex min-w-0 flex-1 items-baseline gap-2.5">
            <h2 className="min-w-0 truncate text-lg font-semibold tracking-tight">
              {title(active)}
            </h2>
            <span className="shrink-0 font-mono text-sm text-muted">
              {ARTIFACT_FILES[active]}
            </span>
          </div>
          {active !== 'everything' && (
            <Button variant="secondary" onClick={onShowEverything}>
              <ButtonLabel>{t('header.showEverything')}</ButtonLabel>
            </Button>
          )}
        </>
      )}
    </div>
  )
}

export default CanvasHeader
