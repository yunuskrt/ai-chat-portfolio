import React from 'react'
import AskNext from '@/components/artifacts/summary/AskNext'
import CoreStack from '@/components/artifacts/summary/CoreStack'
import { TWO_COLUMNS } from '@/components/artifacts/styles'
import SummaryAbout from '@/components/artifacts/SummaryAbout'
import SummaryHero from '@/components/artifacts/SummaryHero'
import { getCoreStack, getSummaryFigures } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = Pick<
  ResolvedPortfolio,
  'profile' | 'skills' | 'projects' | 'certificates' | 'badges'
>

const Summary = ({
  profile,
  skills,
  projects,
  certificates,
  badges,
}: Props) => {
  const about = (
    <SummaryAbout
      bio={profile.bio}
      location={profile.location}
      languages={profile.spokenLanguages.map((language) => language.name)}
      figures={getSummaryFigures({ projects, skills, certificates, badges })}
    />
  )

  return (
    <>
      <SummaryHero
        name={profile.name}
        headline={profile.headline}
        pitch={profile.pitch}
        photo={profile.photo}
        cv={profile.cv}
      />
      {skills.length > 0 ? (
        <div className={TWO_COLUMNS}>
          {about}
          <CoreStack rows={getCoreStack(skills)} />
        </div>
      ) : (
        about
      )}
      <AskNext />
    </>
  )
}

export default Summary
