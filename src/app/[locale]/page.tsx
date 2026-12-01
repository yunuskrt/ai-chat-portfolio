import React from 'react'
import { getLocale } from 'next-intl/server'
import ContextBar from '@/components/workspace/ContextBar'
import Header from '@/components/workspace/Header'
import { getSkillAreas } from '@/lib/content/derived'
import { getPortfolio } from '@/lib/content/load'

type Props = {}

const Home = async ({}: Props) => {
  const locale = await getLocale()
  const { profile, skills } = getPortfolio(locale)

  return (
    <div className="@container flex h-dvh flex-col overflow-hidden bg-ground">
      <Header
        name={profile.name}
        role={profile.role}
        location={profile.location}
        status={profile.status}
        photo={profile.photo}
        cv={profile.cv}
      />
      <ContextBar areas={getSkillAreas(skills)} />
      <main className="min-h-0 flex-1" />
    </div>
  )
}

export default Home
