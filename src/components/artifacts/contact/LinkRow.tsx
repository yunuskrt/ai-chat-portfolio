import React from 'react'
import { ArrowUpRight, Link } from 'lucide-react'
import { useTranslations } from 'next-intl'
import RowLead from '@/components/artifacts/contact/RowLead'
import { ROW, ROW_BUTTON } from '@/components/artifacts/contact/styles'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { formatUrlLabel } from '@/lib/content/derived'

type Props = {
  label: string
  url: string
}

const LinkRow = ({ label, url }: Props) => {
  const t = useTranslations('artifacts.contact')
  const links = useTranslations('artifacts.links')

  return (
    <li className={ROW}>
      <RowLead icon={Link} tone="bg-soft">
        <span className="text-sm text-muted">{label}</span>
        <span className="text-md font-medium break-all text-ink">
          {formatUrlLabel(url)}
        </span>
      </RowLead>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses('secondary', ROW_BUTTON)}
      >
        <ButtonLabel>{t('open')}</ButtonLabel>
        <ArrowUpRight
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <span className="sr-only">{` ${label}, ${links('newTab')}`}</span>
      </a>
    </li>
  )
}

export default LinkRow
