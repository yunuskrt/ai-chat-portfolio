import React from 'react'
import TimelineItem from '@/components/artifacts/work-experience/work-timeline/TimelineItem'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  roles: ResolvedPortfolio['experience']
}

const WorkTimeline = ({ roles }: Props) => {
  return (
    <ol className="flex flex-col">
      {roles.map((role, index) => (
        <TimelineItem
          key={role.id}
          role={role}
          isLast={index === roles.length - 1}
        />
      ))}
    </ol>
  )
}

export default WorkTimeline
