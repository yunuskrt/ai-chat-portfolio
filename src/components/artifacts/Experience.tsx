import React from 'react'
import { useTranslations } from 'next-intl'
import WorkTimeline from '@/components/artifacts/experience/WorkTimeline'
import SectionCard from '@/components/artifacts/SectionCard'
import SkillRows from '@/components/artifacts/SkillRows'
import { getSkillRows, sortExperience } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  skills: ResolvedPortfolio['skills']
  experience: ResolvedPortfolio['experience']
}

const Experience = ({ skills, experience }: Props) => {
  const t = useTranslations('artifacts.experience')
  const skillCopy = useTranslations('artifacts.skills')
  const rows = getSkillRows(skills)
  const primary = rows.find((row) => row.isPrimary)

  return (
    <>
      <SectionCard
        title={t('skills.title')}
        meta={primary && skillCopy('primaryFirst', { area: primary.area })}
        anchor="skills"
      >
        <SkillRows rows={rows} />
      </SectionCard>
      <SectionCard
        title={t('work.title')}
        meta={t('work.order')}
        anchor="experience"
      >
        <WorkTimeline roles={sortExperience(experience)} />
      </SectionCard>
    </>
  )
}

export default Experience
