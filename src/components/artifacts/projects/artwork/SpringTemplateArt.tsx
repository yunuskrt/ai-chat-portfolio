import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
  ART_ON_HIGHLIGHT_LINE,
  ART_SOFT_LINE,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const LAYER = { x: 96, width: 124, height: 28, rx: 8 }

// controller, service and repository; the last slot is left to fill
const LAYERS = [58, 98, 138] as const

const SLOT_Y = 178

const DOTS = [0, 1, 2] as const

const BADGE = { x: 220, y: 58, r: 12 }

// a check mark centred on the badge
const CHECK = 'M-5 0 L-1.5 3.5 L5 -3.5'

const SpringTemplateArt = ({}: Props) => {
  const centerX = LAYER.x + LAYER.width / 2

  return (
    <ArtFrame>
      {LAYERS.slice(0, -1).map((y) => (
        <path
          key={y}
          d={`M${centerX} ${y + LAYER.height} V${y + 40}`}
          className={ART_LINE}
        />
      ))}
      {LAYERS.map((y, index) => (
        <g key={y}>
          <rect
            x={LAYER.x}
            y={y}
            width={LAYER.width}
            height={LAYER.height}
            rx={LAYER.rx}
            className={ART_LINE}
          />
          {DOTS.map((dot) => (
            <circle
              key={dot}
              cx={LAYER.x + 18 + dot * 14}
              cy={y + LAYER.height / 2}
              r={3.5}
              className={index === 0 && dot === 0 ? ART_HIGHLIGHT : ART_MARK}
            />
          ))}
          <path
            d={`M${LAYER.x + 66} ${y + LAYER.height / 2} H${LAYER.x + LAYER.width - 18}`}
            className={ART_LINE}
          />
        </g>
      ))}
      <rect
        x={LAYER.x}
        y={SLOT_Y}
        width={LAYER.width}
        height={LAYER.height - 12}
        rx={LAYER.rx}
        strokeDasharray="4 5"
        className={ART_SOFT_LINE}
      />
      <circle
        cx={BADGE.x}
        cy={BADGE.y}
        r={BADGE.r}
        className={`${ART_HIGHLIGHT} ${ART_HIGHLIGHT_LINE}`}
      />
      <path
        d={CHECK}
        transform={`translate(${BADGE.x} ${BADGE.y})`}
        strokeWidth={2}
        className={ART_ON_HIGHLIGHT_LINE}
      />
    </ArtFrame>
  )
}

export default SpringTemplateArt
