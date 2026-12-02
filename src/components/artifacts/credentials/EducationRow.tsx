import React from 'react'
import { useLocale } from 'next-intl'
import { ROW } from '@/components/artifacts/credentials/styles'
import { formatYearRange } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  entry: ResolvedPortfolio['education'][number]
}

const EducationRow = ({ entry }: Props) => {
  const locale = useLocale()
  const { degree, school, location, start, end } = entry

  return (
    <li className={`${ROW} @card:items-baseline`}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h4 className="text-md font-semibold tracking-tight">{degree}</h4>
        <p className="text-ui text-muted">{`${school} · ${location}`}</p>
      </div>
      <p className="shrink-0 font-mono text-sm text-muted">
        {formatYearRange(start, end, locale)}
      </p>
    </li>
  )
}

export default EducationRow
