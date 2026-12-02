import React, { type ReactNode } from 'react'
import { useLocale } from 'next-intl'
import CaseStudy from '@/components/artifacts/projects/project-card/CaseStudy'
import ProjectLinks from '@/components/artifacts/projects/project-card/ProjectLinks'
import { formatYearRange } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  project: ResolvedPortfolio['projects'][number]
  artwork?: ReactNode
}

const PILL = 'rounded-xs px-2 py-0.5 font-mono text-xs'

const ProjectCard = ({ project, artwork }: Props) => {
  const locale = useLocale()
  const { id, ai, category, title, start, end, summary, stack, links } = project
  const hasCaseStudy = Boolean(project.overview || project.caseStudy)

  return (
    <article
      data-anchor={id}
      className="@container overflow-hidden rounded-xl border border-line bg-card shadow-1"
    >
      <div className="flex flex-col @card:flex-row">
        {artwork && (
          <div
            aria-hidden
            className="h-44 shrink-0 border-b border-line bg-soft @card:h-auto @card:w-1/3 @card:border-r @card:border-b-0"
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
              {formatYearRange(start, end, locale)}
            </span>
          </div>
          <h4 className="text-xl font-semibold tracking-tight">{title}</h4>
          <p className="text-base text-muted">{summary}</p>
          {stack.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {stack.map((item) => (
                <li key={item} className={`${PILL} bg-soft text-ink`}>
                  {item}
                </li>
              ))}
            </ul>
          )}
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
