'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel } from '@/components/ui/button'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'

type Props = {}

// Both open an artifact, which needs the workspace script
const JS_ONLY = 'no-js:hidden!'

const HeroActions = ({}: Props) => {
  const t = useTranslations('artifacts.summary.hero')
  const workspace = useWorkspaceActions()

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => workspace?.open('projects')}
        className={JS_ONLY}
      >
        <span aria-hidden className="size-2 bg-accent" />
        <ButtonLabel>{t('seeAiProjects')}</ButtonLabel>
      </Button>
      <Button
        variant="ghost"
        onClick={() => workspace?.open('contact')}
        className={JS_ONLY}
      >
        <ButtonLabel>{t('contact')}</ButtonLabel>
      </Button>
    </>
  )
}

export default HeroActions
