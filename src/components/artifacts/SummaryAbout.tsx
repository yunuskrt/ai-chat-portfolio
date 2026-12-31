import React from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import SummaryFigures from '@/components/artifacts/summary-about/SummaryFigures'
import SectionCard from '@/components/artifacts/SectionCard'
import { getSummaryFigures } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = Pick<
  ResolvedPortfolio,
  'profile' | 'skills' | 'projects' | 'certificates' | 'badges'
>

const SummaryAbout = ({
  profile,
  skills,
  projects,
  certificates,
  badges,
}: Props) => {
  const t = useTranslations('artifacts.summary.about')
  const format = useFormatter()
  const { bio, location, spokenLanguages } = profile
  const languages = spokenLanguages.map((language) => language.name)
  const figures = getSummaryFigures({ projects, skills, certificates, badges })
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
