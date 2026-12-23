import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
  ART_SOFT_LINE,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const SPEC = { x: 92, y: 52, width: 86, height: 136 }

const ROW = { first: 84, gap: 26, box: 12 }

// done rows are filled, the current one is accent, the rest stay open
const ROWS = ['done', 'done', 'current', 'open'] as const

// the current stage lines up with the current spec row
const PIPELINE = { x: 214, top: 62, gap: 37 }

const NextjsTemplateArt = ({}: Props) => {
  return (
    <ArtFrame>
      <path
        d={`M${SPEC.x} ${SPEC.y + 10} a10 10 0 0 1 10 -10 H${SPEC.x + SPEC.width - 20} L${SPEC.x + SPEC.width} ${SPEC.y + 20} V${SPEC.y + SPEC.height - 10} a10 10 0 0 1 -10 10 H${SPEC.x + 10} a10 10 0 0 1 -10 -10 Z`}
        className={ART_LINE}
      />
      <path
        d={`M${SPEC.x + 16} ${SPEC.y + 18} H${SPEC.x + 50}`}
        className={ART_LINE}
      />
      {ROWS.map((state, index) => {
        const y = ROW.first + index * ROW.gap
        const box = {
          x: SPEC.x + 16,
          y: y - ROW.box / 2,
          width: ROW.box,
          height: ROW.box,
          rx: 3,
        }
        return (
          <g key={index}>
            <rect
              {...box}
              className={
                state === 'done'
                  ? ART_MARK
                  : state === 'current'
                    ? ART_HIGHLIGHT
                    : ART_LINE
              }
            />
            <path
              d={`M${SPEC.x + 38} ${y} H${SPEC.x + SPEC.width - (index % 2 ? 26 : 16)}`}
              className={ART_LINE}
            />
          </g>
        )
      })}
      <path
        d={`M${PIPELINE.x} ${PIPELINE.top} V${PIPELINE.top + (ROWS.length - 1) * PIPELINE.gap}`}
        className={ART_SOFT_LINE}
        strokeDasharray="3 4"
      />
      {ROWS.map((state, index) => {
        const y = PIPELINE.top + index * PIPELINE.gap
        return state === 'current' ? (
          <g key={index}>
            <circle
              cx={PIPELINE.x}
              cy={y}
              r={13}
              className={`fill-card ${ART_HIGHLIGHT_LINE}`}
            />
            <circle cx={PIPELINE.x} cy={y} r={7} className={ART_HIGHLIGHT} />
          </g>
        ) : (
          <circle
            key={index}
            cx={PIPELINE.x}
            cy={y}
            r={7}
            className={state === 'done' ? ART_MARK : `fill-card ${ART_LINE}`}
          />
        )
      })}
      <path
        d={`M${SPEC.x + SPEC.width + 8} ${ROW.first + 2 * ROW.gap} H${PIPELINE.x - 20}`}
        className={ART_HIGHLIGHT_LINE}
      />
    </ArtFrame>
  )
}

export default NextjsTemplateArt
