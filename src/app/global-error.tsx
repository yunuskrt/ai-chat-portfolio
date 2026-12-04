'use client'

import React from 'react'
import { House, RotateCcw } from 'lucide-react'
import { usePathname } from 'next/navigation'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import { geistMono, geistSans } from '@/app/fonts'
import SystemPage from '@/components/system/SystemPage'
import { Button, ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useAppliedTheme } from '@/hooks/use-theme-preference'
import { localeFromPath } from '@/i18n/locales'
import '@/app/globals.css'

type Props = {
  error: unknown
  retry: () => void
}

// This replaces the crashed root layout, so no next-intl provider exists
const ERROR_COPY = {
  en: en.system.error,
  tr: tr.system.error,
  fr: fr.system.error,
}

const GlobalError = ({ retry }: Props) => {
  const locale = localeFromPath(usePathname() ?? '')
  const copy = ERROR_COPY[locale]
  useAppliedTheme()

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <title>{copy.title}</title>
        <SystemPage title={copy.title} text={copy.text}>
          <Button onClick={retry}>
            <RotateCcw
              aria-hidden
              className="size-4"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <ButtonLabel>{copy.retry}</ButtonLabel>
          </Button>
          <a href={`/${locale}`} className={buttonClasses('secondary')}>
            <House
              aria-hidden
              className="size-4"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <ButtonLabel>{copy.home}</ButtonLabel>
          </a>
        </SystemPage>
      </body>
    </html>
  )
}

export default GlobalError
