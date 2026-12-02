import React from 'react'
import { getLocale } from 'next-intl/server'
import Contact from '@/components/artifacts/Contact'
import Credentials from '@/components/artifacts/Credentials'
import Everything from '@/components/artifacts/Everything'
import Experience from '@/components/artifacts/Experience'
import Projects from '@/components/artifacts/Projects'
import Summary from '@/components/artifacts/Summary'
import ContextBar from '@/components/workspace/ContextBar'
import Header from '@/components/workspace/Header'
import ResetOnNavigate from '@/components/workspace/ResetOnNavigate'
import Workspace from '@/components/workspace/Workspace'
import { getAvailableArtifacts, getSkillAreas } from '@/lib/content/derived'
import { getChat, getPortfolio } from '@/lib/content/load'

type Props = {}

const Home = async ({}: Props) => {
  const locale = await getLocale()
  const {
    profile,
    skills,
    experience,
    projects,
    education,
    certificates,
    contact,
  } = getPortfolio(locale)

  return (
    <div className="@container flex h-dvh flex-col overflow-hidden bg-ground">
      <ResetOnNavigate>
        <Workspace
          header={
            <Header
              name={profile.name}
              role={profile.role}
              location={profile.location}
              status={profile.status}
              photo={profile.photo}
              cv={profile.cv}
            />
          }
          contextBar={<ContextBar areas={getSkillAreas(skills)} />}
          available={getAvailableArtifacts({
            profile,
            skills,
            experience,
            projects,
            education,
            certificates,
          })}
          chat={getChat(locale)}
          assistant={{ name: profile.name, photo: profile.photo }}
          cv={profile.cv}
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
                certificates={certificates}
                education={education}
                languages={profile.spokenLanguages}
              />
            ),
            contact: (
              <Contact
                contact={contact}
                status={profile.status}
                cv={profile.cv}
              />
            ),
            everything: (
              <Everything
                profile={profile}
                skills={skills}
                experience={experience}
                projects={projects}
                education={education}
                certificates={certificates}
                contact={contact}
              />
            ),
          }}
        />
      </ResetOnNavigate>
    </div>
  )
}

export default Home
