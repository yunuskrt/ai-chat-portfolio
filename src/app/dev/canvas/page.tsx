import React from 'react'
import { notFound } from 'next/navigation'
import Experience from '@/components/artifacts/Experience'
import Projects from '@/components/artifacts/Projects'
import Summary from '@/components/artifacts/Summary'
import { CanvasPreview } from '@/components/dev/CanvasPreview'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { getPortfolio } from '@/lib/content/load'

type Props = {}

const DevCanvasPage = ({}: Props) => {
  if (process.env.NODE_ENV === 'production') notFound()
  const { profile, skills, experience, projects, certificates } =
    getPortfolio('en')

  return (
    <main className="mx-auto flex max-w-wide flex-col gap-6 p-5 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Canvas</h1>
          <p className="text-sm text-muted">
            Tabs, skeleton, empty state, real Summary, Projects and Experience ·
            dev only
          </p>
        </div>
        <ThemeToggle />
      </header>
      <CanvasPreview
        views={{
          summary: (
            <Summary
              profile={profile}
              skills={skills}
              projects={projects}
              certificates={certificates}
            />
          ),
          projects: <Projects projects={projects} />,
          experience: <Experience skills={skills} experience={experience} />,
        }}
      />
    </main>
  )
}

export default DevCanvasPage
