import React from 'react'
import { ArrowUpRight, Award } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { ROW } from '@/components/artifacts/credentials/styles'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { formatYearRange } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  certificate: ResolvedPortfolio['certificates'][number]
}

const CertificateRow = ({ certificate }: Props) => {
  const t = useTranslations('artifacts.credentials.certificates')
  const links = useTranslations('artifacts.links')
  const locale = useLocale()
  const { name, issuer, date, verifyUrl } = certificate

  return (
    <li className={`${ROW} @card:items-center`}>
      <div className="flex min-w-0 items-center gap-3.5">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-soft text-muted"
        >
          <Award className="size-5" strokeWidth={ICON_STROKE_WIDTH} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h4 className="text-md font-semibold tracking-tight">{name}</h4>
          <p className="text-ui text-muted">
            {`${issuer} · ${formatYearRange(date, date, locale)}`}
          </p>
        </div>
      </div>
      <a
        href={verifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses('secondary', 'self-start @card:self-auto')}
      >
        <ButtonLabel>{t('verify')}</ButtonLabel>
        <ArrowUpRight
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <span className="sr-only">{` ${name}, ${links('newTab')}`}</span>
      </a>
    </li>
  )
}

export default CertificateRow
