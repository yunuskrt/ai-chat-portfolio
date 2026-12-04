'use client'

import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Select } from '@/components/ui/select'
import { requestPageFocus } from '@/hooks/use-page-focus'
import { LOCALES } from '@/i18n/locales'
import { useRouter } from '@/i18n/navigation'

type Props = {
  labelledBy: string
  onSwitch: () => void
}

const LanguageSelect = ({ labelledBy, onSwitch }: Props) => {
  const t = useTranslations('workspace.language')
  const locale = useLocale()
  const router = useRouter()

  const options = LOCALES.map((value) => ({
    value,
    label: t(`names.${value}`),
    lang: value,
  }))

  return (
    <Select
      value={locale}
      options={options}
      labelledBy={labelledBy}
      onValueChange={(next) => {
        onSwitch()
        requestPageFocus()
        // A push, like the old language links
        router.push('/', { locale: next })
      }}
    />
  )
}

export default LanguageSelect
