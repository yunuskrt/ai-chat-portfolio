import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const PLAYERS = [
  [100, 96],
  [220, 96],
  [118, 140],
  [160, 152],
  [202, 140],
  [108, 186],
  [212, 186],
] as const

const GUESS = { x: 160, y: 80 }

const LineupArt = ({}: Props) => {
  return (
    <ArtFrame>
      <rect
        x={30}
        y={16}
        width={260}
        height={260}
        rx={12}
        className={ART_LINE}
      />
      <rect x={110} y={16} width={100} height={40} className={ART_LINE} />
      <path d="M30 196 H290" className={ART_LINE} />
      <circle cx={160} cy={196} r={30} className={ART_LINE} />
      {PLAYERS.map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={7}
          className={ART_MARK}
        />
      ))}
      <circle
        cx={GUESS.x}
        cy={GUESS.y}
        r={17}
        strokeDasharray="4 4"
        className={ART_HIGHLIGHT_LINE}
      />
      <circle cx={GUESS.x} cy={GUESS.y} r={10} className={ART_HIGHLIGHT} />
    </ArtFrame>
  )
}

export default LineupArt
