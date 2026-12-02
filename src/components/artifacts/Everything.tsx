import React, { type ReactNode } from 'react'
import Contact from '@/components/artifacts/Contact'
import Credentials from '@/components/artifacts/Credentials'
import PageNav from '@/components/artifacts/everything/PageNav'
import {
  EVERYTHING_GROUPS,
  type EverythingGroup,
} from '@/components/artifacts/everything/shared'
import Projects from '@/components/artifacts/Projects'
import SkillsByArea from '@/components/artifacts/SkillsByArea'
import SummaryAbout from '@/components/artifacts/SummaryAbout'
import SummaryHero from '@/components/artifacts/SummaryHero'
import WorkExperience from '@/components/artifacts/WorkExperience'
import { getSummaryFigures } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = Pick<
  ResolvedPortfolio,
  | 'profile'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'contact'
>

const Everything = ({
  profile,
  skills,
  experience,
  projects,
  education,
  certificates,
  contact,
}: Props) => {
  const hasCredentials =
    certificates.length + education.length + profile.spokenLanguages.length > 0

  const sections: Record<EverythingGroup, ReactNode> = {
    summary: (
      <>
        <SummaryHero
          name={profile.name}
          status={profile.status}
          headline={profile.headline}
          pitch={profile.pitch}
          photo={profile.photo}
          cv={profile.cv}
        />
        <SummaryAbout
          bio={profile.bio}
          location={profile.location}
          languages={profile.spokenLanguages.map((language) => language.name)}
          figures={getSummaryFigures({ projects, skills, certificates })}
        />
      </>
    ),
    skills: skills.length > 0 && <SkillsByArea skills={skills} />,
    projects: projects.length > 0 && <Projects projects={projects} />,
    experience: experience.length > 0 && (
      <WorkExperience experience={experience} />
    ),
    credentials: hasCredentials && (
      <Credentials
        certificates={certificates}
        education={education}
        languages={profile.spokenLanguages}
      />
    ),
    contact: (
      <Contact contact={contact} status={profile.status} cv={profile.cv} />
    ),
  }
  const shown = EVERYTHING_GROUPS.filter((group) => Boolean(sections[group]))

  return (
    <div className="flex flex-col gap-4">
      <PageNav groups={shown} />
      {shown.map((group) => (
        <div key={group} data-anchor={group} className="flex flex-col gap-4">
          {sections[group]}
        </div>
      ))}
    </div>
  )
}

export default Everything
