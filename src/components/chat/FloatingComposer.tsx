'use client'

import React, { type RefObject } from 'react'
import { ArrowUp, MessageSquare } from 'lucide-react'
import { useTranslations } from 'next-intl'
import AiNote from '@/components/chat/AiNote'
import SlashMenu from '@/components/chat/SlashMenu'
import {
  COMPOSER_BUSY,
  COMPOSER_FOCUS,
  COMPOSER_INPUT,
  COMPOSER_ROW,
} from '@/components/chat/styles'
import { Button, ButtonLabel } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useComposer } from '@/hooks/use-composer'
import type { AskRequest, SubmitScript } from '@/lib/chat/ask'

type Props = {
  chat: SubmitScript
  cv: string
  isBusy: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onAsk: (request: AskRequest) => void
  onAskModel: (text: string) => void
  onOpenChat: () => void
}

const ROW_IDLE = `border-line bg-card ${COMPOSER_FOCUS}`

// Artifact view only: asking here brings the chat back with the answer
const FloatingComposer = ({
  chat,
  cv,
  isBusy,
  inputRef,
  onAsk,
  onAskModel,
  onOpenChat,
}: Props) => {
  const t = useTranslations('chat')
  const { inputId, isMenuOpen, focusProps, inputProps, menuProps, submit } =
    useComposer({
      chat,
      cv,
      isBusy,
      isShortcutOn: true,
      inputRef,
      onAsk,
      onAskModel,
    })

  return (
    <div className="flex flex-col items-center gap-1.5">
      <form
        {...focusProps}
        aria-label={t('floating.label')}
        onSubmit={submit}
        className={`relative w-full ${COMPOSER_ROW} pr-2 pl-2 shadow-2 ${isBusy ? COMPOSER_BUSY : ROW_IDLE}`}
      >
        {isMenuOpen && <SlashMenu {...menuProps} />}
        <Button
          variant="ghost"
          onClick={onOpenChat}
          className="shrink-0 bg-soft px-3"
        >
          <MessageSquare
            aria-hidden
            className="size-4"
            strokeWidth={ICON_STROKE_WIDTH}
          />
          <ButtonLabel>{t('floating.openChat')}</ButtonLabel>
        </Button>
        <label htmlFor={inputId} className="sr-only">
          {t('floating.label')}
        </label>
        <input
          {...inputProps}
          placeholder={isBusy ? t('composer.busy') : t('floating.placeholder')}
          className={COMPOSER_INPUT}
        />
        <Button
          type="submit"
          variant="send"
          disabled={isBusy}
          focusableWhenDisabled
          aria-label={t('composer.send')}
        >
          <ArrowUp aria-hidden className="size-4" strokeWidth={2.25} />
        </Button>
      </form>
      <AiNote className="rounded-full bg-ground px-2" />
    </div>
  )
}

export default FloatingComposer
