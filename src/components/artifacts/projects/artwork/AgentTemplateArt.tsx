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

const CENTER = { x: 160, y: 120 }

const ORBIT = 62

const TOOL = 22

// tool angles in degrees, clockwise from the top
const TOOL_ANGLES = [0, 120, 240] as const

const toPoint = (degrees: number, radius: number) => {
  const radians = ((degrees - 90) * Math.PI) / 180
  return {
    x: CENTER.x + radius * Math.cos(radians),
    y: CENTER.y + radius * Math.sin(radians),
  }
}

const AgentTemplateArt = ({}: Props) => {
  const arrow = toPoint(60, ORBIT)

  return (
    <ArtFrame>
      <circle
        cx={CENTER.x}
        cy={CENTER.y}
        r={ORBIT}
        strokeDasharray="3 5"
        className={ART_SOFT_LINE}
      />
      <path
        d={`M${arrow.x - 7} ${arrow.y - 5} L${arrow.x} ${arrow.y} L${arrow.x - 1} ${arrow.y - 9}`}
        className={ART_SOFT_LINE}
      />
      {TOOL_ANGLES.map((degrees) => {
        const { x, y } = toPoint(degrees, ORBIT)
        return (
          <g key={degrees}>
            <path
              d={`M${CENTER.x} ${CENTER.y} L${x} ${y}`}
              className={degrees === 0 ? ART_HIGHLIGHT_LINE : ART_LINE}
            />
            <rect
              x={x - TOOL / 2}
              y={y - TOOL / 2}
              width={TOOL}
              height={TOOL}
              rx={6}
              className={`fill-card ${ART_LINE}`}
            />
            <circle cx={x} cy={y} r={4} className={ART_MARK} />
          </g>
        )
      })}
      <circle
        cx={CENTER.x}
        cy={CENTER.y}
        r={20}
        className={`fill-card ${ART_HIGHLIGHT_LINE}`}
      />
      <circle cx={CENTER.x} cy={CENTER.y} r={11} className={ART_HIGHLIGHT} />
    </ArtFrame>
  )
}

export default AgentTemplateArt
