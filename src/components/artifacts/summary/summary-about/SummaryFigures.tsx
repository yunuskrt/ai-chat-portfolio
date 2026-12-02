import React from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import type { Figure } from '@/lib/content/derived'

type Props = {
  figures: Figure[]
}

const SummaryFigures = ({ figures }: Props) => {
  const t = useTranslations('artifacts.summary.figures')
  const format = useFormatter()

  return (
    <dl className="mt-1 flex border-t border-line pt-4">
      {figures.map(({ id, count }) => (
        <div
          key={id}
          className="flex min-w-0 flex-1 flex-col-reverse gap-0.5 border-l border-line px-4 first:border-l-0 first:pl-0"
        >
          <dt className="text-sm text-muted">{t(id, { count })}</dt>
          <dd className="text-2xl font-semibold tracking-tight">
            {format.number(count)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default SummaryFigures
