import React from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'

type Props = {
  overview?: string
  caseStudy?: { problem: string; approach: string; result: string }
}

const CaseStudy = ({ overview, caseStudy }: Props) => {
  const t = useTranslations('artifacts.projects.caseStudy')

  const rows = [
    { label: t('overview'), text: overview },
    { label: t('problem'), text: caseStudy?.problem },
    { label: t('approach'), text: caseStudy?.approach },
    { label: t('result'), text: caseStudy?.result },
  ].filter((row) => row.text)

  return (
    <details className="group">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-sm text-ui font-medium text-accent-text pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden">
        {t('toggle')}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform duration-(--duration-fast) group-open:rotate-180"
          strokeWidth={ICON_STROKE_WIDTH}
        />
      </summary>
      <dl className="mt-3 flex flex-col gap-3 rounded-lg bg-soft p-4">
        {rows.map(({ label, text }) => (
          <div
            key={label}
            className="flex flex-col gap-1 @card:flex-row @card:gap-4"
          >
            <dt className="shrink-0 text-sm text-muted @card:w-24">{label}</dt>
            <dd className="text-base">{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}

export default CaseStudy
