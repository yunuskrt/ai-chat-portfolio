import React from 'react'
import { getLocale } from 'next-intl/server'
import Contact from '@/components/artifacts/Contact'
import Credentials from '@/components/artifacts/Credentials'
import Everything from '@/components/artifacts/Everything'
import Experience from '@/components/artifacts/Experience'
import Projects from '@/components/artifacts/Projects'
import Summary from '@/components/artifacts/Summary'
import Header from '@/components/workspace/Header'
import ResetOnNavigate from '@/components/workspace/ResetOnNavigate'
import Workspace from '@/components/workspace/Workspace'
import { getItemNames } from '@/lib/content/anchors'
import {
  getAvailableArtifacts,
  getCredentialsState,
} from '@/lib/content/derived'
import { getChat, getPortfolio } from '@/lib/content/load'
import { buildPersonJsonLd, serializeJsonLd } from '@/lib/seo/person'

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
    badges,
    contact,
  } = getPortfolio(locale)
  const chat = getChat(locale)
  const personJsonLd = buildPersonJsonLd(
    { profile, contact, skills, education },
    locale,
  )

  return (
    <div className="@container flex h-dvh flex-col overflow-hidden bg-ground no-js:h-auto! no-js:min-h-dvh no-js:overflow-visible!">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd) }}
      />
      <ResetOnNavigate>
        <Workspace
          header={
            <Header
              name={profile.name}
              role={profile.role}
              photo={profile.photo}
              cv={profile.cv}
            />
          }
          available={getAvailableArtifacts({
            profile,
            skills,
            experience,
            projects,
            education,
            certificates,
            badges,
          })}
          credentials={getCredentialsState({ certificates, badges })}
          chat={chat}
          itemNames={getItemNames({
            projects,
            experience,
            certificates,
            badges,
          })}
          assistant={{ name: profile.name, photo: chat.avatar }}
          cv={profile.cv}
          views={{
            summary: (
              <Summary
                profile={profile}
                skills={skills}
                projects={projects}
                certificates={certificates}
                badges={badges}
              />
            ),
            projects: <Projects projects={projects} />,
            experience: <Experience skills={skills} experience={experience} />,
            credentials: (
              <Credentials
                certificates={certificates}
                badges={badges}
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
                certificates={certificates}
                badges={badges}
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
