import React, { useEffect, useRef } from 'react'
import { revealInStrip } from '@/components/workspace/shared'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  tabs: ArtifactId[]
  current: ArtifactId
  label: string
  onSelect: (id: ArtifactId) => void
}

const CHIP =
  'h-9 shrink-0 rounded-full border px-4 font-mono text-sm whitespace-nowrap transition-[color,background-color] duration-(--duration-fast) pointer-coarse:h-11'
const CHIP_ON = 'border-ink bg-ink text-pane'
const CHIP_OFF = 'border-line-strong bg-pane text-ink hover:bg-soft'

const SheetChips = ({ tabs, current, label, onSelect }: Props) => {
  const stripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chip = stripRef.current?.querySelector('[aria-pressed="true"]')
    if (chip && stripRef.current) revealInStrip(chip, stripRef.current)
  }, [current])

  return (
    <div
      ref={stripRef}
      role="group"
      aria-label={label}
      className="flex shrink-0 [scrollbar-width:none] gap-2 overflow-x-auto px-5 pb-4"
    >
      {tabs.map((id) => {
        const isCurrent = id === current
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => onSelect(id)}
            className={`${CHIP} ${isCurrent ? CHIP_ON : CHIP_OFF}`}
          >
            {ARTIFACT_FILES[id]}
          </button>
        )
      })}
    </div>
  )
}

export default SheetChips
