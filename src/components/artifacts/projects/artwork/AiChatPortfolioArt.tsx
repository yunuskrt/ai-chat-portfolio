import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_LINE,
  ART_MARK,
  ART_ON_HIGHLIGHT,
  ART_SOFT_LINE,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const WINDOW = { x: 90, y: 52, width: 140, height: 136 }

const DIVIDER_X = 156

const STEPS = [114, 126, 138] as const

const SECTIONS = [
  { y: 66, height: 40 },
  { y: 114, height: 26 },
  { y: 148, height: 26 },
] as const

// a four-point spark on the assistant avatar
const SPARK = 'M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z'

const AiChatPortfolioArt = ({}: Props) => {
  const avatar = { x: WINDOW.x + 18, y: 108 }

  return (
    <ArtFrame>
      <rect
        x={WINDOW.x}
        y={WINDOW.y}
        width={WINDOW.width}
        height={WINDOW.height}
        rx={14}
        className={ART_LINE}
      />
      <path
        d={`M${DIVIDER_X} ${WINDOW.y} V${WINDOW.y + WINDOW.height}`}
        className={ART_LINE}
      />
      <rect
        x={WINDOW.x + 26}
        y={WINDOW.y + 16}
        width={30}
        height={16}
        rx={8}
        className={ART_MARK}
      />
      <circle cx={avatar.x} cy={avatar.y} r={9} className={ART_HIGHLIGHT} />
      <path
        d={SPARK}
        transform={`translate(${avatar.x} ${avatar.y})`}
        className={ART_ON_HIGHLIGHT}
      />
      {STEPS.map((y, index) => (
        <path
          key={y}
          d={`M${avatar.x + 16} ${y} H${DIVIDER_X - (index === 1 ? 22 : 12)}`}
          strokeDasharray={index === 2 ? '3 4' : undefined}
          className={index === 2 ? ART_SOFT_LINE : ART_LINE}
        />
      ))}
      <rect
        x={WINDOW.x + 12}
        y={WINDOW.y + WINDOW.height - 26}
        width={DIVIDER_X - WINDOW.x - 24}
        height={14}
        rx={7}
        className={ART_LINE}
      />
      {SECTIONS.map(({ y, height }) => (
        <rect
          key={y}
          x={DIVIDER_X + 12}
          y={y}
          width={WINDOW.x + WINDOW.width - DIVIDER_X - 24}
          height={height}
          rx={6}
          className={ART_LINE}
        />
      ))}
    </ArtFrame>
  )
}

export default AiChatPortfolioArt
