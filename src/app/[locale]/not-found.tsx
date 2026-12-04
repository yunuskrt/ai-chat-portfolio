import React from 'react'
import { ArrowLeft, Download } from 'lucide-react'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import SystemPage from '@/components/system/SystemPage'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { Link } from '@/i18n/navigation'
import { getPortfolio } from '@/lib/content/load'

type Props = {}

export const generateMetadata = async (): Promise<Metadata> => {
  const locale = await getLocale()
  const t = await getTranslations('system.notFound')
  return { title: `${t('title')} — ${getPortfolio(locale).profile.name}` }
}

const NotFound = async ({}: Props) => {
  const locale = await getLocale()
  const t = await getTranslations()
  const { profile } = getPortfolio(locale)

  return (
    <SystemPage
      title={t('system.notFound.title')}
      text={t('system.notFound.text')}
      identity={
        <div className="min-w-0">
          <p className="truncate text-md font-semibold tracking-tight">
            {profile.name}
          </p>
          <p className="truncate text-sm text-muted">{profile.role}</p>
        </div>
      }
    >
      <Link href="/" className={buttonClasses('primary')}>
        <ArrowLeft
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <ButtonLabel>{t('system.notFound.back')}</ButtonLabel>
      </Link>
      <a href={profile.cv} download className={buttonClasses('secondary')}>
        <Download
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <ButtonLabel>{t('workspace.header.downloadCv')}</ButtonLabel>
      </a>
    </SystemPage>
  )
}

export default NotFound
