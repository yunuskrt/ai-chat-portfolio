import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
  ART_ON_HIGHLIGHT,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const PANEL = { x: 84, y: 48, width: 152, height: 144 }
const ROWS = [78, 120, 162] as const
const ACTIVE_ROW = 1
const TRACK = { x: 184, width: 36, height: 18 }
const KNOB_RADIUS = 6

const SettingConfiguratorArt = ({}: Props) => {
  const right = PANEL.x + PANEL.width

  return (
    <ArtFrame>
      <rect
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.width}
        height={PANEL.height}
        rx={12}
        className={ART_LINE}
      />
      {ROWS.slice(1).map((y) => (
        <path
          key={y}
          d={`M${PANEL.x} ${y - 21} H${right}`}
          className={ART_LINE}
        />
      ))}
      {ROWS.map((y, index) => {
        const isActive = index === ACTIVE_ROW
        const knobX = isActive
          ? TRACK.x + TRACK.width - TRACK.height / 2
          : TRACK.x + TRACK.height / 2
        return (
          <g key={y}>
            <path d={`M100 ${y - 4} H156`} className={ART_LINE} />
            <path d={`M100 ${y + 6} H134`} className={ART_LINE} />
            <rect
              x={TRACK.x}
              y={y - TRACK.height / 2}
              width={TRACK.width}
              height={TRACK.height}
              rx={TRACK.height / 2}
              className={
                isActive ? `${ART_HIGHLIGHT} ${ART_HIGHLIGHT_LINE}` : ART_LINE
              }
            />
            <circle
              cx={knobX}
              cy={y}
              r={KNOB_RADIUS}
              className={isActive ? ART_ON_HIGHLIGHT : ART_MARK}
            />
          </g>
        )
      })}
    </ArtFrame>
  )
}

export default SettingConfiguratorArt
