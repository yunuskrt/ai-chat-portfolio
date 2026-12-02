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

const GLOBE = { cx: 160, cy: 120, r: 78 }

const NODES = [
  [118, 82],
  [206, 90],
  [104, 146],
  [196, 162],
  [168, 58],
] as const

const HUB = { x: 152, y: 118 }

// links between outer nodes, by index into NODES
const LINKS = [
  [0, 4],
  [4, 1],
  [2, 3],
] as const

// the hub links to these nodes, drawn in accent
const HUB_LINKS = [0, 1, 3] as const

const DiplomaticArt = ({}: Props) => {
  const { cx, cy, r } = GLOBE

  return (
    <ArtFrame>
      <circle cx={cx} cy={cy} r={r} className={ART_LINE} />
      <ellipse cx={cx} cy={cy} rx={r * 0.4} ry={r} className={ART_LINE} />
      <ellipse cx={cx} cy={cy} rx={r * 0.78} ry={r} className={ART_LINE} />
      <path d={`M${cx - r} ${cy} H${cx + r}`} className={ART_LINE} />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.36} className={ART_LINE} />
      {LINKS.map(([from, to]) => (
        <path
          key={`${from}-${to}`}
          d={`M${NODES[from][0]} ${NODES[from][1]} L${NODES[to][0]} ${NODES[to][1]}`}
          strokeDasharray="3 4"
          className={ART_SOFT_LINE}
        />
      ))}
      {HUB_LINKS.map((index) => (
        <path
          key={index}
          d={`M${HUB.x} ${HUB.y} L${NODES[index][0]} ${NODES[index][1]}`}
          className={ART_HIGHLIGHT_LINE}
        />
      ))}
      {NODES.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} className={ART_MARK} />
      ))}
      <circle cx={HUB.x} cy={HUB.y} r={13} className={ART_HIGHLIGHT_LINE} />
      <circle cx={HUB.x} cy={HUB.y} r={7} className={ART_HIGHLIGHT} />
    </ArtFrame>
  )
}

export default DiplomaticArt
