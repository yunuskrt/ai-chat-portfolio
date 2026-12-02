import React from 'react'
import { Check } from 'lucide-react'
import {
  SPINNER,
  STEP_ICON,
} from '@/components/chat/message-stream/assistant-message/steps-block/styles'
import type { StepStatus } from '@/lib/chat/steps'

type Props = {
  status: StepStatus
}

const CHECK_SIZE = 10
const CHECK_STROKE = 3

const StepIcon = ({ status }: Props) => {
  switch (status) {
    case 'waiting':
      return (
        <span
          aria-hidden
          className={`${STEP_ICON} border border-dashed border-muted`}
        />
      )
    case 'running':
      return <span aria-hidden className={SPINNER} />
    case 'done':
      return (
        <span
          aria-hidden
          className={`${STEP_ICON} flex items-center justify-center bg-success text-pane`}
        >
          <Check size={CHECK_SIZE} strokeWidth={CHECK_STROKE} />
        </span>
      )
  }
}

export default StepIcon
