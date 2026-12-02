import React from 'react'
import { Download, FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  ICON,
  ICON_BOX,
  ROW_BUTTON,
  ROW_TEXT,
} from '@/components/artifacts/contact/styles'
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
      <div className={ROW_TEXT}>
        <span aria-hidden className={`${ICON_BOX} bg-card`}>
          <FileText className={ICON} strokeWidth={ICON_STROKE_WIDTH} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-mono text-ui text-ink">
            {fileName}
          </span>
          <span className="text-sm text-muted">PDF</span>
        </div>
      </div>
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
