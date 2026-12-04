import React from 'react'
import SkillsByArea from '@/components/artifacts/SkillsByArea'
import WorkExperience from '@/components/artifacts/WorkExperience'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  skills: ResolvedPortfolio['skills']
  experience: ResolvedPortfolio['experience']
}

const Experience = ({ skills, experience }: Props) => {
  return (
    <>
      {skills.length > 0 && <SkillsByArea skills={skills} />}
      {experience.length > 0 && <WorkExperience experience={experience} />}
    </>
  )
}

export default Experience
