import React, { type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import CaseStudy from '@/components/artifacts/projects/project-card/CaseStudy'
import ProjectLinks from '@/components/artifacts/projects/project-card/ProjectLinks'
import StackPills from '@/components/artifacts/StackPills'
import { SPAN_ROW } from '@/components/artifacts/styles'
import { formatYear, formatYearRange } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  project: ResolvedPortfolio['projects'][number]
  artwork?: ReactNode
  isWide?: boolean
}

const PILL = 'rounded-xs px-2 py-0.5 font-mono text-xs'

// A paired card in the wide view stacks its artwork on top, as in D15
const PAIRED_ROW = '@two-col/column:flex-col'
const PAIRED_ART =
  '@two-col/column:h-44 @two-col/column:w-auto @two-col/column:border-r-0 @two-col/column:border-b'

const ProjectCard = ({ project, artwork, isWide = false }: Props) => {
  const t = useTranslations('artifacts.projects')
  const locale = useLocale()
  const { id, ai, category, title, start, end, summary, stack, links } = project
  const dates =
    end === null
      ? t('ongoing', { start: formatYear(start, locale) })
      : formatYearRange(start, end, locale)
  const hasCaseStudy = Boolean(project.overview || project.caseStudy)

  return (
    <article
      data-anchor={id}
      className={`@container overflow-hidden rounded-xl border border-line bg-card shadow-1 ${isWide ? SPAN_ROW : ''}`}
    >
      <div
        className={`flex flex-col @card:flex-row ${isWide ? '' : PAIRED_ROW}`}
      >
        {artwork && (
          <div
            aria-hidden
            className={`h-44 shrink-0 border-b border-line bg-soft @card:h-auto @card:w-1/3 @card:border-r @card:border-b-0 ${isWide ? '' : PAIRED_ART}`}
          >
            {artwork}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-5 @card:p-6">
          <div className="flex items-start justify-between gap-3">
            <span
              className={
                ai
                  ? `${PILL} bg-accent-soft text-accent-text`
                  : `${PILL} bg-soft text-muted`
              }
            >
              {category}
            </span>
            <span className="shrink-0 font-mono text-xs text-muted">
              {dates}
            </span>
          </div>
          <h4 className="text-xl font-semibold tracking-tight">{title}</h4>
          <p className="text-base text-muted">{summary}</p>
          <StackPills items={stack} />
          {links.length > 0 && <ProjectLinks links={links} />}
          {hasCaseStudy && (
            <CaseStudy
              overview={project.overview}
              caseStudy={project.caseStudy}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export default ProjectCard
