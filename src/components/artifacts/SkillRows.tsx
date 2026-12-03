import React from 'react'
import { useTranslations } from 'next-intl'
import type { StackRow } from '@/lib/content/derived'

type Props = {
  rows: StackRow[]
}

const ROW = 'flex flex-col gap-2 @card:flex-row @card:gap-4'
const LABEL = 'flex shrink-0 flex-col items-start gap-1.5 @card:w-40'
const PILLS = 'flex min-w-0 flex-wrap content-start items-start gap-1.5'
const PILL = 'rounded-xs px-2 py-0.5 text-sm'

const SkillRows = ({ rows }: Props) => {
  const t = useTranslations('artifacts.skills')

  return (
    <dl className="flex flex-col">
      {rows.map(({ area, isPrimary, shown, hidden }) => (
        <div
          key={area}
          data-primary={isPrimary || undefined}
          className={
            isPrimary
              ? `${ROW} mb-1 rounded-lg bg-accent-soft px-4 py-3.5`
              : `${ROW} border-t border-line py-3.5 first:border-t-0 first:pt-0 last:pb-0 [[data-primary]+&]:border-t-0`
          }
        >
          <dt className={LABEL}>
            <span className="text-ui font-medium">{area}</span>
            {isPrimary && (
              <span className="rounded-xs bg-accent px-1.5 py-0.5 font-mono text-xs font-medium text-on-accent">
                {t('primary')}
              </span>
            )}
          </dt>
          <dd className={PILLS}>
            {shown.map((item) => (
              <span
                key={item}
                className={
                  isPrimary
                    ? `${PILL} border border-accent/35 text-accent-text`
                    : `${PILL} bg-soft text-ink`
                }
              >
                {item}
              </span>
            ))}
            {hidden > 0 && (
              <span className={`${PILL} border border-line text-muted`}>
                <span aria-hidden>+{hidden}</span>
                <span className="sr-only">{t('more', { count: hidden })}</span>
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default SkillRows
