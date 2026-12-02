import React from 'react'

type Props = {
  items: string[]
}

const StackPills = ({ items }: Props) => {
  if (items.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-xs bg-soft px-2 py-0.5 font-mono text-xs text-ink"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export default StackPills
