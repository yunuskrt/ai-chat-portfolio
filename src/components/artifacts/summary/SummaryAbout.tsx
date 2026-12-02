import React from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import SummaryFigures from '@/components/artifacts/summary/summary-about/SummaryFigures'
import SectionCard from '@/components/artifacts/SectionCard'
import type { Figure } from '@/lib/content/derived'

type Props = {
  bio: string
  location: string
  languages: string[]
  figures: Figure[]
}

const SummaryAbout = ({ bio, location, languages, figures }: Props) => {
  const t = useTranslations('artifacts.summary.about')
  const format = useFormatter()
  const spoken = format.list(languages, { type: 'conjunction' })

  return (
    <SectionCard
      title={t('title')}
      meta={spoken ? `${location} · ${spoken}` : location}
      anchor="about"
    >
      <p className="text-base">{bio}</p>
      {figures.length > 0 && <SummaryFigures figures={figures} />}
    </SectionCard>
  )
}

export default SummaryAbout
