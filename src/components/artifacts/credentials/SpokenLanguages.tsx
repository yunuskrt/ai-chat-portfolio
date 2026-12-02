import React from 'react'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  languages: ResolvedPortfolio['profile']['spokenLanguages']
}

const SpokenLanguages = ({ languages }: Props) => {
  return (
    <ul className="flex flex-wrap gap-2">
      {languages.map(({ name, level }) => (
        <li
          key={name}
          className="flex items-baseline gap-2 rounded-lg bg-soft px-3.5 py-2 text-ui"
        >
          <span className="font-medium text-ink">{name}</span>
          <span className="text-muted">{level}</span>
        </li>
      ))}
    </ul>
  )
}

export default SpokenLanguages
