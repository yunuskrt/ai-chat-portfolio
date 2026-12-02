import React from 'react'
import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'
import SummaryPhoto from '@/components/artifacts/summary/summary-hero/SummaryPhoto'
import { Button, ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import StatusPill from '@/components/workspace/StatusPill'

type Props = {
  name: string
  status: string
  headline: string
  pitch: string
  photo: string
  cv: string
}

const SummaryHero = ({ name, status, headline, pitch, photo, cv }: Props) => {
  const t = useTranslations('artifacts.summary.hero')

  return (
    <section
      data-anchor="hero"
      className="@container rounded-2xl border border-line bg-card shadow-1"
    >
      <div className="flex flex-col gap-5 p-5 @card:flex-row-reverse @card:items-start @card:gap-8 @card:p-7">
        <SummaryPhoto photo={photo} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
          <StatusPill text={status} className="flex max-w-full" />
          <h3 className="text-display-sm font-semibold @card:text-display">
            {name}
          </h3>
          <p className="text-lg font-semibold tracking-tight">{headline}</p>
          <p className="text-base text-muted">{pitch}</p>
          <div className="mt-2 flex max-w-full flex-wrap items-center gap-2">
            <a href={cv} download className={buttonClasses('primary')}>
              <Download
                aria-hidden
                className="size-4"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              <ButtonLabel>{t('downloadCv')}</ButtonLabel>
            </a>
            <Button variant="secondary">
              <span aria-hidden className="size-2 bg-accent" />
              <ButtonLabel>{t('seeAiProjects')}</ButtonLabel>
            </Button>
            <Button variant="ghost">
              <ButtonLabel>{t('contact')}</ButtonLabel>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SummaryHero
