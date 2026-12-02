import React from 'react'
import { Button as BaseButton } from '@base-ui/react/button'
import { useTranslations } from 'next-intl'
import {
  askForIntent,
  type AskableIntent,
  type AskRequest,
} from '@/lib/chat/ask'

export type SuggestionChip = AskableIntent & { chipLabel: string }

type Props = {
  chips: SuggestionChip[]
  isBusy: boolean
  onAsk: (request: AskRequest) => void
  // The composer's row scrolls sideways on mobile; inline rows always wrap
  isBar?: boolean
}

const BAR =
  '-mx-4 -my-1 overflow-x-auto px-4 py-1 [scrollbar-width:none] @split:mx-0 @split:my-0 @split:flex-wrap @split:overflow-visible @split:px-0 @split:py-0'

const CHIP =
  'inline-flex h-9 max-w-56 shrink-0 items-center rounded-full border border-line bg-pane px-3.5 text-sm font-medium text-ink transition-[color,background-color] duration-(--duration-fast) select-none hover:not-data-disabled:bg-soft data-disabled:cursor-not-allowed data-disabled:bg-soft data-disabled:text-muted pointer-coarse:h-11'

const SuggestionChips = ({ chips, isBusy, onAsk, isBar = false }: Props) => {
  const t = useTranslations('chat.chips')

  if (chips.length === 0) return null

  return (
    <div
      role="group"
      aria-label={t('label')}
      className={`flex gap-2 ${isBar ? BAR : 'flex-wrap'}`}
    >
      {chips.map((chip) => (
        <BaseButton
          key={chip.id}
          disabled={isBusy}
          focusableWhenDisabled
          onClick={() => onAsk(askForIntent(chip.chipLabel, chip))}
          className={CHIP}
        >
          <span className="min-w-0 truncate">{chip.chipLabel}</span>
        </BaseButton>
      ))}
    </div>
  )
}

export default SuggestionChips
