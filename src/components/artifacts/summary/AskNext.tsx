import React from 'react'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {}

const ASK_NEXT = [
  'projects',
  'experience',
  'credentials',
  'contact',
] as const satisfies readonly ArtifactId[]

const AskNext = ({}: Props) => {
  const t = useTranslations('artifacts.summary.askNext')

  return (
    <div className="flex flex-col gap-2.5 pt-2">
      <p aria-hidden className="text-sm text-muted">
        {t('label')}
      </p>
      <div
        role="group"
        aria-label={t('label')}
        className="flex flex-wrap gap-2"
      >
        {ASK_NEXT.map((id) => (
          <Button key={id} variant="secondary" className="rounded-full">
            <ButtonLabel>{t(id)}</ButtonLabel>
            <ArrowRight
              aria-hidden
              className="size-4 text-muted"
              strokeWidth={ICON_STROKE_WIDTH}
            />
          </Button>
        ))}
      </div>
    </div>
  )
}

export default AskNext
