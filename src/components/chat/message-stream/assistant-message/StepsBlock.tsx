import React, { useId, useState, type TransitionEvent } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'
import StepRow from '@/components/chat/message-stream/assistant-message/steps-block/StepRow'
import { SPINNER } from '@/components/chat/message-stream/assistant-message/steps-block/styles'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import type { AnswerPhase } from '@/lib/chat/reducer'
import { stepStatus, type Step } from '@/lib/chat/steps'
import { stepDurations, stepsTotalMs } from '@/lib/chat/timing'

type Props = {
  steps: Step[]
  phase: AnswerPhase
  stepsDone: number
  // Live steps arrive one by one, with measured times
  live?: { durations: number[]; workMs: number }
}

const CHEVRON_SIZE = 14
const MS_PER_SECOND = 1000

const BOX_OPEN = 'w-full rounded-lg bg-soft'
const BUTTON_OPEN = 'h-9 px-3'
// Without motion no transition ends, so the closed block shrinks in CSS
const BOX_CLOSING = `${BOX_OPEN} motion-reduce:w-fit motion-reduce:rounded-sm motion-reduce:bg-pane`
const BUTTON_CLOSING = `${BUTTON_OPEN} motion-reduce:h-7 motion-reduce:px-2.5`

// Reaches the 44px touch target without growing the block
const TOUCH_AREA =
  'relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2'

const StepsBlock = ({ steps, phase, stepsDone, live }: Props) => {
  const t = useTranslations('chat.steps')
  const format = useFormatter()
  const rowsId = useId()
  const [toggled, setToggled] = useState<boolean | null>(null)
  const durations = live?.durations ?? stepDurations(steps.length)
  const totalMs = live?.workMs ?? stepsTotalMs(steps.length)
  // A live step may still run after the reply has started
  const isRunning = live ? phase !== 'done' : phase === 'steps'
  const isWorking = phase === 'steps' || (isRunning && stepsDone < steps.length)
  const isOpen = isWorking || (toggled ?? phase !== 'done')
  // Shrinks to the compact button only once the rows finish collapsing
  const [isSettled, setSettled] = useState(phase === 'done')
  const isCompact = !isOpen && isSettled
  const boxSize = isCompact
    ? 'w-fit rounded-sm bg-pane'
    : isOpen
      ? BOX_OPEN
      : BOX_CLOSING
  const buttonSize = isCompact
    ? 'h-7 px-2.5'
    : isOpen
      ? BUTTON_OPEN
      : BUTTON_CLOSING
  const used = t('used', {
    count: steps.length,
    seconds: format.number(totalMs / MS_PER_SECOND, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
  })
  const Chevron = isOpen ? ChevronDown : ChevronRight

  const toggle = () => {
    setToggled(!isOpen)
    setSettled(false)
  }

  const onRowsTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isOpen) setSettled(true)
  }

  return (
    <div className={`border border-line font-mono text-xs ${boxSize}`}>
      {isWorking ? (
        <div className="flex h-9 items-center gap-2 px-3">
          <span aria-hidden className={SPINNER} />
          <span className="text-ink">{t('working')}</span>
          {!live && (
            <span className="ml-auto text-muted">
              {t('progress', { done: stepsDone, total: steps.length })}
            </span>
          )}
        </div>
      ) : (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={rowsId}
          onClick={toggle}
          className={`flex w-full items-center gap-1.5 text-left text-muted transition-[color,background-color] duration-(--duration-fast) hover:text-ink ${TOUCH_AREA} ${buttonSize}`}
        >
          <Chevron
            aria-hidden
            size={CHEVRON_SIZE}
            strokeWidth={ICON_STROKE_WIDTH}
          />
          {used}
        </button>
      )}
      <div
        id={rowsId}
        inert={!isOpen}
        onTransitionEnd={onRowsTransitionEnd}
        onTransitionCancel={onRowsTransitionEnd}
        className={`grid transition-[grid-template-rows] duration-(--duration-base) ease-(--ease-standard) [contain:inline-size] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <ol
            className={`border-t border-line py-1 ${steps.length === 0 ? 'hidden' : ''}`}
          >
            {steps.map((step, index) => (
              <StepRow
                key={`${step.tool}-${index}`}
                step={step}
                status={stepStatus(index, { isRunning, stepsDone })}
                durationMs={durations[index] ?? 0}
              />
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

export default StepsBlock
