import React, { type ReactNode } from 'react'
import Contact from '@/components/artifacts/Contact'
import Credentials from '@/components/artifacts/Credentials'
import PageNav from '@/components/artifacts/everything/PageNav'
import Projects from '@/components/artifacts/Projects'
import SkillsByArea from '@/components/artifacts/SkillsByArea'
import SummaryAbout from '@/components/artifacts/SummaryAbout'
import SummaryHero from '@/components/artifacts/SummaryHero'
import WorkExperience from '@/components/artifacts/WorkExperience'
import {
  getCredentialsState,
  getEverythingGroups,
  type EverythingGroup,
} from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = Pick<
  ResolvedPortfolio,
  | 'profile'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'badges'
  | 'contact'
>

const Everything = ({
  profile,
  skills,
  experience,
  projects,
  education,
  certificates,
  badges,
  contact,
}: Props) => {
  const sections: Record<EverythingGroup, ReactNode> = {
    summary: (
      <>
        <SummaryHero profile={profile} />
        <SummaryAbout
          profile={profile}
          skills={skills}
          projects={projects}
          certificates={certificates}
          badges={badges}
        />
      </>
    ),
    skills: <SkillsByArea skills={skills} />,
    projects: <Projects projects={projects} />,
    experience: <WorkExperience experience={experience} />,
    credentials: (
      <Credentials
        certificates={certificates}
        badges={badges}
        education={education}
        languages={profile.spokenLanguages}
      />
    ),
    contact: <Contact contact={contact} cv={profile.cv} />,
  }
  const shown = getEverythingGroups({
    profile,
    skills,
    experience,
    projects,
    education,
    certificates,
    badges,
  })

  return (
    <div className="flex flex-col gap-4">
      <PageNav
        groups={shown}
        credentials={getCredentialsState({ certificates, badges })}
      />
      {shown.map((group) => (
        <div key={group} data-anchor={group} className="flex flex-col gap-4">
          {sections[group]}
        </div>
      ))}
    </div>
  )
}

export default Everything
