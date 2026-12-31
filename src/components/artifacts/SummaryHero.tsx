import React from 'react'
import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'
import HeroActions from '@/components/artifacts/summary-hero/HeroActions'
import SummaryPhoto from '@/components/artifacts/summary-hero/SummaryPhoto'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = Pick<ResolvedPortfolio, 'profile'>

const SummaryHero = ({ profile }: Props) => {
  const t = useTranslations('artifacts.summary.hero')
  const { name, headline, pitch, photo, cv } = profile

  return (
    <section
      data-anchor="hero"
      className="@container rounded-2xl border border-line bg-card shadow-1"
    >
      <div className="flex flex-col gap-5 p-5 @card:flex-row-reverse @card:items-start @card:gap-8 @card:p-7">
        <SummaryPhoto photo={photo} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
          <h3 className="text-display-sm font-semibold @card:text-display @two-col/column:text-hero-wide">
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
            <HeroActions />
          </div>
        </div>
      </div>
    </section>
  )
}

export default SummaryHero
