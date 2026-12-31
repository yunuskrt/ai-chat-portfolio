import React, { type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'

type Props = {
  icon: LucideIcon
  tone: 'bg-soft' | 'bg-card'
  children: ReactNode
}

const RowLead = ({ icon: Icon, tone, children }: Props) => {
  return (
    <div className="flex min-w-0 items-center gap-3.5">
      <span
        aria-hidden
        className={`flex size-10 shrink-0 items-center justify-center rounded-md text-muted ${tone}`}
      >
        <Icon className="size-5" strokeWidth={ICON_STROKE_WIDTH} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">{children}</div>
    </div>
  )
}

export default RowLead
