'use client'

import React from 'react'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'
import { askForIntent } from '@/lib/chat/ask'
import { ASK_NEXT, type AskNextId } from '@/lib/chat/suggestions'

type Props = {}

type AskNextButton = {
  slot: AskNextId
  label?: string
  onClick?: (label: string) => void
}

const AskNext = ({}: Props) => {
  const t = useTranslations('artifacts.summary.askNext')
  const workspace = useWorkspaceActions()

  // Outside the workspace (dev previews) the buttons render inert
  const buttons: AskNextButton[] = workspace
    ? workspace.askNext.map((intent) => ({
        slot: intent.slot,
        label: intent.chipLabel,
        onClick: (label) => workspace.ask(askForIntent(label, intent)),
      }))
    : ASK_NEXT.map((slot) => ({ slot }))

  if (buttons.length === 0) return null

  return (
    <div className="flex flex-col gap-2.5 pt-2">
      <p aria-hidden className="text-sm text-muted">
        {t('label')}
      </p>
      <div
        role="group"
        aria-label={t('label')}
        className="flex flex-wrap gap-2"
      >
        {buttons.map(({ slot, label = t(slot), onClick }) => (
          <Button
            key={slot}
            variant="secondary"
            className="rounded-full"
            disabled={workspace?.isBusy}
            focusableWhenDisabled
            onClick={() => onClick?.(label)}
          >
            <ButtonLabel>{label}</ButtonLabel>
            <ArrowRight
              aria-hidden
              className="size-4 text-muted"
              strokeWidth={ICON_STROKE_WIDTH}
            />
          </Button>
        ))}
      </div>
    </div>
  )
}

export default AskNext
