import React from 'react'
import { useTranslations } from 'next-intl'
import { PROJECT_ARTWORK } from '@/components/artifacts/projects/artwork/registry'
import ProjectCard from '@/components/artifacts/projects/ProjectCard'
import { TWO_COLUMNS } from '@/components/artifacts/styles'
import {
  pairProjects,
  sortProjects,
  type PairedProject,
} from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  projects: ResolvedPortfolio['projects']
}

const Projects = ({ projects }: Props) => {
  const t = useTranslations('artifacts.projects')
  const titles = useTranslations('workspace.artifacts')
  const sorted = sortProjects(projects)
  const featured = sorted.filter((project) => project.featured)
  const others = sorted.filter((project) => !project.featured)
  const hasAi = projects.some((project) => project.ai)
  const meta = t('count', { count: projects.length })

  const renderGroup = (group: PairedProject<(typeof projects)[number]>[]) =>
    group.length > 0 && (
      <div className={TWO_COLUMNS}>
        {group.map(({ project, isWide }) => {
          const Art = PROJECT_ARTWORK[project.id]
          return (
            <ProjectCard
              key={project.id}
              project={project}
              artwork={Art && <Art />}
              isWide={isWide}
            />
          )
        })}
      </div>
    )

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-2xl font-semibold tracking-tight">
          {titles('projects')}
        </h3>
        <p className="text-sm text-muted">
          {hasAi ? `${meta} · ${t('aiFirst')}` : meta}
        </p>
      </div>
      {renderGroup(pairProjects(featured, true))}
      {featured.length > 0 && others.length > 0 && (
        <h3 className="pt-3 text-lg font-semibold tracking-tight">
          {t('more')}
        </h3>
      )}
      {renderGroup(pairProjects(others, false))}
    </>
  )
}

export default Projects
