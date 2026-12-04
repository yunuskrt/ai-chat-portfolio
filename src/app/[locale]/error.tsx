'use client'

import React from 'react'
import { House, RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'
import SystemPage from '@/components/system/SystemPage'
import { Button, ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { Link } from '@/i18n/navigation'

type Props = {
  error: unknown
  retry: () => void
}

// Shows no error details: a visitor gets a way back, never a stack
const ErrorPage = ({ retry }: Props) => {
  const t = useTranslations('system.error')

  return (
    <SystemPage title={t('title')} text={t('text')}>
      <Button onClick={retry}>
        <RotateCcw
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <ButtonLabel>{t('retry')}</ButtonLabel>
      </Button>
      <Link href="/" className={buttonClasses('secondary')}>
        <House aria-hidden className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
        <ButtonLabel>{t('home')}</ButtonLabel>
      </Link>
    </SystemPage>
  )
}

export default ErrorPage
