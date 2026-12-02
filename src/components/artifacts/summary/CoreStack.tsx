import React from 'react'
import { useTranslations } from 'next-intl'
import SectionCard from '@/components/artifacts/SectionCard'
import SkillRows from '@/components/artifacts/SkillRows'
import type { StackRow } from '@/lib/content/derived'

type Props = {
  rows: StackRow[]
}

const CoreStack = ({ rows }: Props) => {
  const t = useTranslations('artifacts.summary.stack')
  const skillCopy = useTranslations('artifacts.skills')
  const primary = rows.find((row) => row.isPrimary)

  return (
    <SectionCard
      title={t('title')}
      meta={primary && skillCopy('primaryFirst', { area: primary.area })}
      anchor="stack"
    >
      <SkillRows rows={rows} />
    </SectionCard>
  )
}

export default CoreStack
