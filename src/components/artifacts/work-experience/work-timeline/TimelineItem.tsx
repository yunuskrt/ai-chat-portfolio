import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import StackPills from '@/components/artifacts/StackPills'
import StatusPill from '@/components/artifacts/work-experience/work-timeline/timeline-item/StatusPill'
import { formatMonth, formatMonthRange } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  role: ResolvedPortfolio['experience'][number]
  isLast: boolean
}

const DOT = 'mt-1 size-3 shrink-0 rounded-full'

const TimelineItem = ({ role, isLast }: Props) => {
  const t = useTranslations('artifacts.experience.work')
  const locale = useLocale()
  const { id, company, type, location, start, end, highlights, tags } = role
  const isCurrent = end === null
  const dates = isCurrent
    ? t('ongoing', { start: formatMonth(start, locale) })
    : formatMonthRange(start, end, locale)

  return (
    <li
      data-anchor={id}
      // Padded so a citation ring clears the text; the margin keeps the layout
      className="-mx-3 -my-2 grid grid-cols-[auto_1fr] gap-x-4 rounded-lg border border-transparent px-3 py-2 @card:grid-cols-[10rem_auto_1fr]"
    >
      <p className="col-start-2 row-start-1 pb-1.5 font-mono text-sm text-muted @card:col-start-1 @card:pb-0">
        {dates}
      </p>
      <div
        aria-hidden
        className="col-start-1 row-span-2 row-start-1 flex flex-col items-center @card:col-start-2 @card:row-span-1"
      >
        <span
          className={`${DOT} ${isCurrent ? 'bg-ink' : 'border-2 border-line-strong'}`}
        />
        {!isLast && <span className="mt-1.5 w-px flex-1 bg-line" />}
      </div>
      <div
        className={`col-start-2 row-start-2 flex min-w-0 flex-col gap-2.5 @card:col-start-3 @card:row-start-1 ${isLast ? '' : 'pb-7'}`}
      >
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h4 className="text-md font-semibold tracking-tight">
              {role.role}
            </h4>
            {isCurrent && (
              <StatusPill text={t('now')} className="flex shrink-0" />
            )}
          </div>
          <p className="text-ui text-muted">
            <span className="font-medium text-ink">{company}</span>
            {` · ${type} · ${location}`}
          </p>
        </div>
        {highlights.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex gap-2.5 text-base">
                <span
                  aria-hidden
                  className="mt-2.5 size-1.5 shrink-0 rounded-full border border-muted"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        )}
        <StackPills items={tags} />
      </div>
    </li>
  )
}

export default TimelineItem
