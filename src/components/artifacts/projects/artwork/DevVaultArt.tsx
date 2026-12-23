import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const NOTE = { x: 92, y: 64, width: 86, height: 120, offset: 10 }

const TEXT_LINES = [26, 40, 54, 68, 82] as const

const BRANCH = { x: 206, top: 56, bottom: 184 }

const COMMITS = [72, 120, 168] as const

const HEAD = { x: 226, y: 96 }

const DevVaultArt = ({}: Props) => {
  const front = { x: NOTE.x + NOTE.offset, y: NOTE.y - NOTE.offset }

  return (
    <ArtFrame>
      <rect
        x={NOTE.x}
        y={NOTE.y}
        width={NOTE.width}
        height={NOTE.height}
        rx={10}
        className={ART_LINE}
      />
      <rect
        x={front.x}
        y={front.y}
        width={NOTE.width}
        height={NOTE.height}
        rx={10}
        className={`fill-card ${ART_LINE}`}
      />
      <path
        d={`M${front.x + 14} ${front.y + 14} l6 5 -6 5`}
        className={ART_HIGHLIGHT_LINE}
      />
      {TEXT_LINES.map((offset, index) => (
        <path
          key={offset}
          d={`M${front.x + (index === 0 ? 28 : 14)} ${front.y + offset} H${front.x + NOTE.width - (index % 2 ? 30 : 16)}`}
          className={ART_LINE}
        />
      ))}
      <path
        d={`M${BRANCH.x} ${BRANCH.top} V${BRANCH.bottom}`}
        className={ART_LINE}
      />
      <path
        d={`M${BRANCH.x} ${COMMITS[1]} C${BRANCH.x} ${HEAD.y + 6} ${HEAD.x} ${HEAD.y + 18} ${HEAD.x} ${HEAD.y}`}
        className={ART_HIGHLIGHT_LINE}
      />
      {COMMITS.map((y) => (
        <circle key={y} cx={BRANCH.x} cy={y} r={6} className={ART_MARK} />
      ))}
      <circle cx={HEAD.x} cy={HEAD.y} r={8} className={ART_HIGHLIGHT} />
    </ArtFrame>
  )
}

export default DevVaultArt
