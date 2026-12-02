'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel } from '@/components/ui/button'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'

type Props = {}

const HeroActions = ({}: Props) => {
  const t = useTranslations('artifacts.summary.hero')
  const workspace = useWorkspaceActions()

  return (
    <>
      <Button variant="secondary" onClick={() => workspace?.open('projects')}>
        <span aria-hidden className="size-2 bg-accent" />
        <ButtonLabel>{t('seeAiProjects')}</ButtonLabel>
      </Button>
      <Button variant="ghost" onClick={() => workspace?.open('contact')}>
        <ButtonLabel>{t('contact')}</ButtonLabel>
      </Button>
    </>
  )
}

export default HeroActions
