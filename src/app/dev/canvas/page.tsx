import React from 'react'
import { notFound } from 'next/navigation'
import Contact from '@/components/artifacts/Contact'
import Credentials from '@/components/artifacts/Credentials'
import Everything from '@/components/artifacts/Everything'
import Experience from '@/components/artifacts/Experience'
import Projects from '@/components/artifacts/Projects'
import Summary from '@/components/artifacts/Summary'
import { CanvasPreview } from '@/components/dev/CanvasPreview'
import { ToastProvider } from '@/components/ui/toast'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { getItemNames } from '@/lib/content/anchors'
import { getChat, getPortfolio } from '@/lib/content/load'

type Props = {}

// fake cards to check the layout until real credentials exist (E06)
const SAMPLE_PURPOSE =
  'Why I took it and what it proves, long enough to wrap onto a second line.'

const SAMPLE_CERTIFICATES = [
  {
    id: 'sample-certificate-a',
    name: 'Sample certificate A',
    issuer: 'Example issuer',
    date: '2025-03',
    purpose: SAMPLE_PURPOSE,
    skills: ['Python', 'RAG'],
    image: '/credentials/sample-certificate-a.webp',
    pdf: '/credentials/sample-certificate-a.pdf',
    verifyUrl: 'https://example.com/verify/a',
  },
  {
    id: 'sample-certificate-b',
    name: 'Sample certificate B with a longer name that wraps',
    issuer: 'Example issuer',
    date: '2024-11',
    purpose: SAMPLE_PURPOSE,
    skills: ['TypeScript'],
    image: '/credentials/sample-certificate-b.webp',
  },
]

const SAMPLE_BADGES = [
  {
    id: 'sample-badge',
    name: 'Sample badge',
    issuer: 'Example issuer',
    date: '2025-06',
    level: 'Associate',
    purpose: SAMPLE_PURPOSE,
    skills: ['AWS', 'Cloud'],
    image: '/credentials/sample-badge.webp',
    verifyUrl: 'https://example.com/verify/badge',
  },
]

const DevCanvasPage = ({}: Props) => {
  if (process.env.NODE_ENV === 'production') notFound()
  const {
    profile,
    skills,
    experience,
    projects,
    education,
    certificates,
    badges,
    contact,
  } = getPortfolio('en')
  const chat = getChat('en')

  return (
    <main className="mx-auto flex max-w-wide flex-col gap-6 p-5 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Canvas</h1>
          <p className="text-sm text-muted">
            Messages, tabs, skeleton, empty state, real artifacts (sample
            certificates and badges in Credentials and Everything) · dev only
          </p>
        </div>
        <ThemeToggle />
      </header>
      <ToastProvider>
        <CanvasPreview
          chat={chat}
          itemNames={getItemNames({
            projects,
            experience,
            certificates,
            badges,
          })}
          assistant={{ name: profile.name, photo: chat.avatar }}
          views={{
            summary: (
              <Summary
                profile={profile}
                skills={skills}
                projects={projects}
                certificates={certificates}
                badges={SAMPLE_BADGES}
              />
            ),
            projects: <Projects projects={projects} />,
            experience: <Experience skills={skills} experience={experience} />,
            credentials: (
              <Credentials
                certificates={SAMPLE_CERTIFICATES}
                badges={SAMPLE_BADGES}
                education={education}
                languages={profile.spokenLanguages}
              />
            ),
            contact: <Contact contact={contact} cv={profile.cv} />,
            everything: (
              <Everything
                profile={profile}
                skills={skills}
                experience={experience}
                projects={projects}
                education={education}
                certificates={SAMPLE_CERTIFICATES}
                badges={SAMPLE_BADGES}
                contact={contact}
              />
            ),
          }}
        />
      </ToastProvider>
    </main>
  )
}

export default DevCanvasPage
