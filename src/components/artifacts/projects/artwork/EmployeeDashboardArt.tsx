import React from 'react'
import ArtFrame from '@/components/artifacts/projects/artwork/ArtFrame'
import {
  ART_HIGHLIGHT,
  ART_HIGHLIGHT_LINE,
  ART_LINE,
  ART_MARK,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {}

const WINDOW = { x: 84, y: 48, width: 152, height: 144 }
const BASELINE = 120
const BAR = { width: 14, gap: 10, x: 102 }
const BAR_HEIGHTS = [26, 44, 34, 58, 38] as const
const PEAK = 3
const TABLE_ROWS = [142, 160, 178] as const

const EmployeeDashboardArt = ({}: Props) => {
  return (
    <ArtFrame>
      <rect
        x={WINDOW.x}
        y={WINDOW.y}
        width={WINDOW.width}
        height={WINDOW.height}
        rx={12}
        className={ART_LINE}
      />
      <path d={`M100 ${BASELINE} H220`} className={ART_LINE} />
      {BAR_HEIGHTS.map((height, index) => (
        <rect
          key={index}
          x={BAR.x + index * (BAR.width + BAR.gap)}
          y={BASELINE - height}
          width={BAR.width}
          height={height}
          rx={3}
          className={
            index === PEAK ? `${ART_HIGHLIGHT} ${ART_HIGHLIGHT_LINE}` : ART_LINE
          }
        />
      ))}
      {TABLE_ROWS.map((y) => (
        <g key={y}>
          <circle cx={104} cy={y} r={4} className={ART_MARK} />
          <path d={`M116 ${y} H170`} className={ART_LINE} />
          <path d={`M186 ${y} H216`} className={ART_LINE} />
        </g>
      ))}
    </ArtFrame>
  )
}

export default EmployeeDashboardArt
