import React from 'react'

type Props = {
  id: string
  command: string
  description: string
  isHighlighted: boolean
  onHover: () => void
  onRun: () => void
}

const CommandRow = ({
  id,
  command,
  description,
  isHighlighted,
  onHover,
  onRun,
}: Props) => {
  return (
    <li
      id={id}
      role="option"
      aria-selected={isHighlighted}
      onMouseMove={onHover}
      onClick={onRun}
      className={`flex min-h-9.5 cursor-pointer items-center gap-3 rounded-md px-3 pointer-coarse:min-h-11 ${isHighlighted ? 'bg-soft' : ''}`}
    >
      <span className="w-28 shrink-0 font-mono text-sm text-accent-text">
        {command}
      </span>
      <span className="min-w-0 flex-1 text-ui text-ink">{description}</span>
      {isHighlighted && (
        <kbd
          aria-hidden
          className="grid size-5 shrink-0 place-items-center rounded-xs border border-line bg-pane font-mono text-xs text-muted"
        >
          ↵
        </kbd>
      )}
    </li>
  )
}

export default CommandRow
