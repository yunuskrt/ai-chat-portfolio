import React from 'react'
import { notFound } from 'next/navigation'
import Credentials from '@/components/artifacts/Credentials'
import Experience from '@/components/artifacts/Experience'
import Projects from '@/components/artifacts/Projects'
import Summary from '@/components/artifacts/Summary'
import { CanvasPreview } from '@/components/dev/CanvasPreview'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { getPortfolio } from '@/lib/content/load'

type Props = {}

// fake rows to check the layout until real certificates exist (Phase 31)
const SAMPLE_CERTIFICATES = [
  {
    name: 'Sample certificate A',
    issuer: 'Example issuer',
    date: '2025-03',
    verifyUrl: 'https://example.com/verify/a',
  },
  {
    name: 'Sample certificate B with a longer name that wraps',
    issuer: 'Example issuer',
    date: '2024-11',
    verifyUrl: 'https://example.com/verify/b',
  },
]

const DevCanvasPage = ({}: Props) => {
  if (process.env.NODE_ENV === 'production') notFound()
  const { profile, skills, experience, projects, education, certificates } =
    getPortfolio('en')

  return (
    <main className="mx-auto flex max-w-wide flex-col gap-6 p-5 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Canvas</h1>
          <p className="text-sm text-muted">
            Tabs, skeleton, empty state, real Summary, Projects, Experience and
            Credentials (sample certificates) · dev only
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
          credentials: (
            <Credentials
              certificates={SAMPLE_CERTIFICATES}
              education={education}
              languages={profile.spokenLanguages}
            />
          ),
        }}
      />
    </main>
  )
}

export default DevCanvasPage
