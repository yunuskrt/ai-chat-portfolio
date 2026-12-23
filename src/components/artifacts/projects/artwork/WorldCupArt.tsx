import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_LINE,
  ART_MARK,
  ART_SOFT_LINE,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const ROW = { first: 62, gap: 30, height: 16 }

const RANK_X = 100

const BAR_X = 116

// bar widths of a five-player group leaderboard, leader first
const SCORES = [112, 92, 76, 58, 38] as const

const WorldCupArt = ({}: Props) => {
  return (
    <ArtFrame>
      <path
        d={`M${BAR_X - 6} ${ROW.first - 14} V${ROW.first + (SCORES.length - 1) * ROW.gap + 14}`}
        className={ART_SOFT_LINE}
      />
      {SCORES.map((width, index) => {
        const y = ROW.first + index * ROW.gap
        const isLeader = index === 0
        return (
          <g key={width}>
            <circle
              cx={RANK_X}
              cy={y}
              r={isLeader ? 7 : 5}
              className={isLeader ? ART_HIGHLIGHT : ART_MARK}
            />
            <rect
              x={BAR_X}
              y={y - ROW.height / 2}
              width={width}
              height={ROW.height}
              rx={ROW.height / 2}
              className={isLeader ? ART_HIGHLIGHT : ART_LINE}
            />
          </g>
        )
      })}
    </ArtFrame>
  )
}

export default WorldCupArt
