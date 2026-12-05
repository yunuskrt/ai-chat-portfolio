'use client'

import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Select } from '@/components/ui/select'
import { useSwitchLocale } from '@/hooks/use-switch-locale'
import { LOCALES } from '@/i18n/locales'

type Props = {
  labelledBy: string
  onSwitch: () => void
}

const LanguageSelect = ({ labelledBy, onSwitch }: Props) => {
  const t = useTranslations('workspace.language')
  const locale = useLocale()
  const switchLocale = useSwitchLocale()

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
        switchLocale(next)
      }}
    />
  )
}

export default LanguageSelect
