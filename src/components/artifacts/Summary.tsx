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
  'profile' | 'skills' | 'projects' | 'certificates'
>

const Summary = ({ profile, skills, projects, certificates }: Props) => {
  return (
    <>
      <SummaryHero
        name={profile.name}
        status={profile.status}
        headline={profile.headline}
        pitch={profile.pitch}
        photo={profile.photo}
        cv={profile.cv}
      />
      <div className={TWO_COLUMNS}>
        <SummaryAbout
          bio={profile.bio}
          location={profile.location}
          languages={profile.spokenLanguages.map((language) => language.name)}
          figures={getSummaryFigures({ projects, skills, certificates })}
        />
        <CoreStack rows={getCoreStack(skills)} />
      </div>
      <AskNext />
    </>
  )
}

export default Summary
