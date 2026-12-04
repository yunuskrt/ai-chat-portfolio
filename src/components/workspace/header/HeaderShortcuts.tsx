'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel } from '@/components/ui/button'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'

type Props = {}

const HeaderShortcuts = ({}: Props) => {
  const t = useTranslations('workspace.header')
  const workspace = useWorkspaceActions()

  return (
    <div className="hidden items-center gap-1 @header:flex no-js:hidden!">
      <Button variant="ghost" onClick={() => workspace?.open('everything')}>
        <ButtonLabel>{t('showEverything')}</ButtonLabel>
      </Button>
      <Button variant="ghost" onClick={() => workspace?.open('contact')}>
        <ButtonLabel>{t('contact')}</ButtonLabel>
      </Button>
    </div>
  )
}

export default HeaderShortcuts
