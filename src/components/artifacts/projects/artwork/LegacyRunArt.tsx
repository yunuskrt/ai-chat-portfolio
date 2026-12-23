import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const ROUNDS = [
  { x: 96, ys: [60, 100, 140, 180] },
  { x: 132, ys: [80, 160] },
  { x: 168, ys: [120] },
] as const

const ROUND_WIDTH = 36

const BALL = { x: 216, y: 120, r: 15 }

// the path through the bracket that wins, by row in each round
const WINNER_ROWS = [1, 0, 0] as const

const LegacyRunArt = ({}: Props) => {
  return (
    <ArtFrame>
      {ROUNDS.map(({ x, ys }, round) =>
        ys.map((y, row) => {
          const isWinner = WINNER_ROWS[round] === row
          const next = ROUNDS[round + 1]?.ys[Math.floor(row / 2)] ?? y
          const isFinal = round === ROUNDS.length - 1
          const end = isFinal ? BALL.x - BALL.r : x + ROUND_WIDTH
          return (
            <g key={`${round}-${row}`}>
              <path
                d={`M${x} ${y} H${end} V${next}`}
                className={isWinner ? ART_HIGHLIGHT_LINE : ART_LINE}
              />
              <circle cx={x} cy={y} r={4} className={ART_MARK} />
            </g>
          )
        }),
      )}
      <circle
        cx={BALL.x}
        cy={BALL.y}
        r={BALL.r}
        className={ART_HIGHLIGHT_LINE}
      />
      <path
        d={`M${BALL.x} ${BALL.y - BALL.r} V${BALL.y + BALL.r} M${BALL.x - BALL.r} ${BALL.y} H${BALL.x + BALL.r}`}
        className={ART_HIGHLIGHT_LINE}
      />
      <path
        d={`M${BALL.x - 10} ${BALL.y - 10} Q${BALL.x - 4} ${BALL.y} ${BALL.x - 10} ${BALL.y + 10} M${BALL.x + 10} ${BALL.y - 10} Q${BALL.x + 4} ${BALL.y} ${BALL.x + 10} ${BALL.y + 10}`}
        className={ART_HIGHLIGHT_LINE}
      />
    </ArtFrame>
  )
}

export default LegacyRunArt
