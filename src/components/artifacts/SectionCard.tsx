import React, { type ReactNode } from 'react'

type Props = {
  title: string
  meta?: string
  anchor: string
  children: ReactNode
}

const SectionCard = ({ title, meta, anchor, children }: Props) => {
  return (
    <section
      data-anchor={anchor}
      className="@container rounded-xl border border-line bg-card shadow-1"
    >
      <div className="flex flex-col gap-4 p-5 @card:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
          {meta && <p className="text-sm text-muted">{meta}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

export default SectionCard
