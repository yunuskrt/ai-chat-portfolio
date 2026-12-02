import React from 'react'
import AskNext from '@/components/artifacts/summary/AskNext'
import CoreStack from '@/components/artifacts/summary/CoreStack'
import SummaryAbout from '@/components/artifacts/summary/SummaryAbout'
import SummaryHero from '@/components/artifacts/summary/SummaryHero'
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
      <SummaryAbout
        bio={profile.bio}
        location={profile.location}
        languages={profile.spokenLanguages.map((language) => language.name)}
        figures={getSummaryFigures({ projects, skills, certificates })}
      />
      <CoreStack rows={getCoreStack(skills)} />
      <AskNext />
    </>
  )
}

export default Summary
