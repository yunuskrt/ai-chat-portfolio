'use client'

import React, { type RefObject } from 'react'
import { ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import AiNote from '@/components/chat/AiNote'
import SlashMenu from '@/components/chat/SlashMenu'
import {
  COMPOSER_BUSY,
  COMPOSER_FOCUS,
  COMPOSER_INPUT,
  COMPOSER_ROW,
} from '@/components/chat/styles'
import SuggestionChips, {
  type SuggestionChip,
} from '@/components/chat/SuggestionChips'
import { Button } from '@/components/ui/button'
import { useComposer } from '@/hooks/use-composer'
import type { AskRequest, SubmitScript } from '@/lib/chat/ask'

type Props = {
  chat: SubmitScript
  chips: SuggestionChip[]
  cv: string
  isBusy: boolean
  isShortcutOn: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onAsk: (request: AskRequest) => void
  onAskModel: (text: string) => void
  onReveal?: () => void
}

const ROW_IDLE = `border-line bg-pane shadow-1 ${COMPOSER_FOCUS}`

const Composer = ({
  chat,
  chips,
  cv,
  isBusy,
  isShortcutOn,
  inputRef,
  onAsk,
  onAskModel,
  onReveal,
}: Props) => {
  const t = useTranslations('chat.composer')
  const {
    inputId,
    isMenuOpen,
    focusProps,
    inputProps,
    menuProps,
    submit,
    openMenu,
  } = useComposer({
    chat,
    cv,
    isBusy,
    isShortcutOn,
    inputRef,
    onAsk,
    onAskModel,
    onReveal,
  })

  return (
    <div
      {...focusProps}
      className="flex flex-col gap-3 bg-pane px-4 pt-2 pb-4 @split:px-5"
    >
      <SuggestionChips chips={chips} isBusy={isBusy} onAsk={onAsk} isBar />
      <form
        onSubmit={submit}
        className={`relative ${COMPOSER_ROW} pr-2 pl-4 ${isBusy ? COMPOSER_BUSY : ROW_IDLE}`}
      >
        {isMenuOpen && <SlashMenu {...menuProps} />}
        <label htmlFor={inputId} className="sr-only">
          {t('label')}
        </label>
        <input
          {...inputProps}
          placeholder={isBusy ? t('busy') : t('placeholder')}
          className={COMPOSER_INPUT}
        />
        <Button
          variant="icon"
          disabled={isBusy}
          focusableWhenDisabled
          aria-label={t('commands')}
          onClick={openMenu}
          className={`border font-mono text-base ${isMenuOpen ? 'border-accent bg-accent-soft text-accent-text' : 'border-line'}`}
        >
          /
        </Button>
        <Button
          type="submit"
          variant="send"
          disabled={isBusy}
          focusableWhenDisabled
          aria-label={t('send')}
        >
          <ArrowUp aria-hidden className="size-4" strokeWidth={2.25} />
        </Button>
      </form>
      <AiNote className="-mt-1.5 px-1" />
    </div>
  )
}

export default React.memo(Composer)
