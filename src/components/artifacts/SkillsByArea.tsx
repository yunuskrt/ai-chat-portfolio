import React from 'react'
import { useTranslations } from 'next-intl'
import SectionCard from '@/components/artifacts/SectionCard'
import SkillRows from '@/components/artifacts/SkillRows'
import { getSkillRows } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  skills: ResolvedPortfolio['skills']
}

const SkillsByArea = ({ skills }: Props) => {
  const t = useTranslations('artifacts.experience.skills')
  const skillCopy = useTranslations('artifacts.skills')
  const rows = getSkillRows(skills)
  const primary = rows.find((row) => row.isPrimary)

  return (
    <SectionCard
      title={t('title')}
      meta={primary && skillCopy('primaryFirst', { area: primary.area })}
      anchor="skills"
    >
      <SkillRows rows={rows} />
    </SectionCard>
  )
}

export default SkillsByArea
