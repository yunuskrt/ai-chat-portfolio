import React from 'react'

type Props = {
  text: string
  className?: string
}

const StatusPill = ({ text, className = 'flex' }: Props) => {
  return (
    <p
      className={`min-w-0 items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-sm font-medium text-success-text ${className}`}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-success" />
      <span className="truncate">{text}</span>
    </p>
  )
}

export default StatusPill
