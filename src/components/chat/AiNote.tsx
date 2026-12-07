import React from 'react'
import { useTranslations } from 'next-intl'

type Props = {
  className?: string
}

const AiNote = ({ className = '' }: Props) => {
  const t = useTranslations('chat.composer')

  return <p className={`text-xs text-muted ${className}`}>{t('aiNote')}</p>
}

export default AiNote
