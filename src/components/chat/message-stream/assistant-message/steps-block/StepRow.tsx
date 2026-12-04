import React from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import StepIcon from '@/components/chat/message-stream/assistant-message/steps-block/step-row/StepIcon'
import { formatStep, type Step, type StepStatus } from '@/lib/chat/steps'

type Props = {
  step: Step
  status: StepStatus
  durationMs: number
}

const StepRow = ({ step, status, durationMs }: Props) => {
  const t = useTranslations('chat.steps')
  const format = useFormatter()
  const { fn, arg } = formatStep(step)
  const isWaiting = status === 'waiting'

  return (
    <li className="flex h-7 items-center gap-2.5 px-3 font-mono text-xs">
      <StepIcon status={status} />
      <span className="min-w-0 flex-1 truncate">
        <span className={isWaiting ? 'text-muted' : 'text-ink'}>{fn}</span>
        <span className="text-muted">({arg})</span>
        <span className="sr-only">{`, ${t(status)}`}</span>
      </span>
      {status === 'done' && (
        <span className="shrink-0 text-muted">
          {format.number(durationMs, {
            style: 'unit',
            unit: 'millisecond',
            unitDisplay: 'narrow',
          })}
        </span>
      )}
    </li>
  )
}

export default StepRow
