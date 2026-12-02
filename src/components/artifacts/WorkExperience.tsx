import React from 'react'
import { useTranslations } from 'next-intl'
import SectionCard from '@/components/artifacts/SectionCard'
import WorkTimeline from '@/components/artifacts/work-experience/WorkTimeline'
import { sortExperience } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  experience: ResolvedPortfolio['experience']
}

const WorkExperience = ({ experience }: Props) => {
  const t = useTranslations('artifacts.experience.work')

  return (
    <SectionCard title={t('title')} meta={t('order')} anchor="experience">
      <WorkTimeline roles={sortExperience(experience)} />
    </SectionCard>
  )
}

export default WorkExperience
