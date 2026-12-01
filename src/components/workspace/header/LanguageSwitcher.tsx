import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import {
  SEGMENTED_GROUP,
  SEGMENTED_GROUP_FULL,
  SEGMENTED_ITEM,
  SEGMENTED_ITEM_FULL,
  SEGMENTED_ITEM_OFF,
  SEGMENTED_ITEM_ON,
} from '@/components/workspace/styles'
import { LOCALES } from '@/i18n/locales'
import { Link } from '@/i18n/navigation'

type Props = {
  fullWidth?: boolean
}

const COMPACT_ITEM = 'min-w-9 px-2 pointer-coarse:min-w-11'

const LanguageSwitcher = ({ fullWidth = false }: Props) => {
  const t = useTranslations('workspace.language')
  const currentLocale = useLocale()

  return (
    <div
      role="group"
      aria-label={t('label')}
      className={`${SEGMENTED_GROUP} ${fullWidth ? SEGMENTED_GROUP_FULL : ''}`}
    >
      {LOCALES.map((locale) => {
        const isCurrent = locale === currentLocale
        return (
          <Link
            key={locale}
            href="/"
            locale={locale}
            hrefLang={locale}
            lang={locale}
            aria-label={t(`names.${locale}`)}
            aria-current={isCurrent ? 'true' : undefined}
            className={`${SEGMENTED_ITEM} ${
              fullWidth ? SEGMENTED_ITEM_FULL : COMPACT_ITEM
            } ${isCurrent ? SEGMENTED_ITEM_ON : SEGMENTED_ITEM_OFF}`}
          >
            {locale.toUpperCase()}
          </Link>
        )
      })}
    </div>
  )
}

export default LanguageSwitcher
