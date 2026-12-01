import React from 'react'
import { getLocale } from 'next-intl/server'
import CanvasPane from '@/components/workspace/CanvasPane'
import ChatPane from '@/components/workspace/ChatPane'
import ContextBar from '@/components/workspace/ContextBar'
import Header from '@/components/workspace/Header'
import SplitLayout from '@/components/workspace/SplitLayout'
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
      <SplitLayout
        chat={
          <ChatPane contextBar={<ContextBar areas={getSkillAreas(skills)} />} />
        }
        canvas={<CanvasPane />}
      />
    </div>
  )
}

export default Home
