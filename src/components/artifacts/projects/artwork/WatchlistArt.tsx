import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_ON_HIGHLIGHT,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const POSTER = { width: 44, height: 64, gap: 12, x: 82, y: 50 }
const COLUMNS = 3
const ROWS = 2
const PICK = { column: 1, row: 0 }

// a five-point star centred on the picked poster
const STAR =
  'M0 -9 L2.6 -3.6 L8.6 -2.8 L4.2 1.4 L5.3 7.3 L0 4.5 L-5.3 7.3 L-4.2 1.4 L-8.6 -2.8 L-2.6 -3.6 Z'

const WatchlistArt = ({}: Props) => {
  const posters = Array.from({ length: COLUMNS * ROWS }, (_, index) => ({
    column: index % COLUMNS,
    row: Math.floor(index / COLUMNS),
  }))

  return (
    <ArtFrame>
      {posters.map(({ column, row }) => {
        const x = POSTER.x + column * (POSTER.width + POSTER.gap)
        const y = POSTER.y + row * (POSTER.height + POSTER.gap)
        const isPick = column === PICK.column && row === PICK.row
        return (
          <g key={`${column}-${row}`}>
            <rect
              x={x}
              y={y}
              width={POSTER.width}
              height={POSTER.height}
              rx={6}
              className={
                isPick ? `${ART_HIGHLIGHT} ${ART_HIGHLIGHT_LINE}` : ART_LINE
              }
            />
            {isPick ? (
              <path
                d={STAR}
                transform={`translate(${x + POSTER.width / 2} ${y + POSTER.height / 2})`}
                className={ART_ON_HIGHLIGHT}
              />
            ) : (
              <path
                d={`M${x + 10} ${y + POSTER.height - 14} H${x + POSTER.width - 10}`}
                className={ART_LINE}
              />
            )}
          </g>
        )
      })}
    </ArtFrame>
  )
}

export default WatchlistArt
