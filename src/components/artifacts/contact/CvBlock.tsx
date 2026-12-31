import React from 'react'
import { Download, FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import RowLead from '@/components/artifacts/contact/RowLead'
import { ROW_BUTTON } from '@/components/artifacts/contact/styles'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'

type Props = {
  cv: string
}

const CvBlock = ({ cv }: Props) => {
  const t = useTranslations('artifacts.contact.cv')
  const fileName = cv.split('/').at(-1) ?? cv

  return (
    <div
      data-anchor="cv"
      className="flex flex-col gap-3 rounded-lg border border-transparent bg-soft px-4 py-3.5 @card:flex-row @card:items-center @card:justify-between @card:gap-4"
    >
      <RowLead icon={FileText} tone="bg-card">
        <span className="truncate font-mono text-ui text-ink">{fileName}</span>
        <span className="text-sm text-muted">PDF</span>
      </RowLead>
      <a href={cv} download className={buttonClasses('primary', ROW_BUTTON)}>
        <Download
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <ButtonLabel>{t('download')}</ButtonLabel>
      </a>
    </div>
  )
}

export default CvBlock
