'use client'

import React, {
  useId,
  useMemo,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react'
import { ArrowUp } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import SlashMenu from '@/components/chat/composer/SlashMenu'
import SuggestionChips, {
  type SuggestionChip,
} from '@/components/chat/SuggestionChips'
import { Button } from '@/components/ui/button'
import { useSlashShortcut } from '@/hooks/use-slash-shortcut'
import {
  askForIntent,
  planSubmit,
  type AskRequest,
  type SubmitScript,
} from '@/lib/chat/ask'
import {
  filterCommands,
  isSlashQuery,
  listCommands,
  moveHighlight,
  type SlashCommand,
} from '@/lib/chat/commands'

type Props = {
  chat: SubmitScript
  chips: SuggestionChip[]
  cv: string
  isBusy: boolean
  isShortcutOn: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onAsk: (request: AskRequest) => void
  onReveal?: () => void
}

const ROW =
  'flex h-13 items-center gap-2 rounded-xl border pr-2 pl-4 transition-[background-color,border-color,box-shadow] duration-(--duration-fast) pointer-coarse:h-14.5'

const ROW_IDLE =
  'border-line bg-pane shadow-1 focus-within:border-ink focus-within:shadow-[0_0_0_3px_var(--color-accent-soft)]'

const ROW_BUSY = 'border-line bg-soft'

const downloadFile = (href: string) => {
  const link = document.createElement('a')
  link.href = href
  link.download = ''
  link.click()
}

const Composer = ({
  chat,
  chips,
  cv,
  isBusy,
  isShortcutOn,
  inputRef,
  onAsk,
  onReveal,
}: Props) => {
  const t = useTranslations('chat.composer')
  const locale = useLocale()
  const listId = useId()
  const [text, setText] = useState('')
  const [highlight, setHighlight] = useState(0)
  const [isDismissed, setDismissed] = useState(false)
  const [hasFocus, setFocus] = useState(false)

  useSlashShortcut(inputRef, isShortcutOn, onReveal)

  const commands = useMemo(() => listCommands(chat.intents), [chat.intents])
  const matches = useMemo(
    () => filterCommands(commands, text),
    [commands, text],
  )
  const isMenuOpen = hasFocus && !isBusy && !isDismissed && isSlashQuery(text)
  const optionId = (index: number) => `${listId}-${index}`

  const changeText = (value: string) => {
    setText(value)
    setHighlight(0)
    setDismissed(false)
  }

  const runCommand = (command: SlashCommand) => {
    if (isBusy) return
    changeText('')
    if (command.kind === 'cv') {
      downloadFile(cv)
      return
    }
    const intent = chat.intents.find(({ id }) => id === command.intentId)
    if (intent) onAsk(askForIntent(command.command, intent))
  }

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    inputRef.current?.focus()
    if (isBusy) return
    const plan = planSubmit(text, chat, locale)
    if (plan.kind === 'none') return
    changeText('')
    if (plan.kind === 'cv') downloadFile(cv)
    else onAsk(plan.request)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isMenuOpen) return
    const current = matches[highlight]
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setHighlight(moveHighlight(highlight, delta, matches.length))
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDismissed(true)
    } else if (event.key === 'Enter' && current) {
      event.preventDefault()
      runCommand(current)
    } else if (event.key === 'Tab' && current && current.command !== text) {
      event.preventDefault()
      changeText(current.command)
    }
  }

  const openMenu = () => {
    changeText('/')
    inputRef.current?.focus()
  }

  return (
    <div
      onFocus={() => setFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false)
      }}
      className="flex flex-col gap-3 bg-pane px-4 pt-2 pb-4 @split:px-5"
    >
      <SuggestionChips chips={chips} isBusy={isBusy} onAsk={onAsk} isBar />
      <form
        onSubmit={submit}
        className={`relative ${ROW} ${isBusy ? ROW_BUSY : ROW_IDLE}`}
      >
        {isMenuOpen && (
          <SlashMenu
            id={listId}
            query={text}
            commands={matches}
            highlight={highlight}
            optionId={optionId}
            onHover={setHighlight}
            onRun={runCommand}
          />
        )}
        <label htmlFor={`${listId}-input`} className="sr-only">
          {t('label')}
        </label>
        <input
          ref={inputRef}
          id={`${listId}-input`}
          type="text"
          role="combobox"
          autoComplete="off"
          enterKeyHint="send"
          aria-autocomplete="list"
          aria-expanded={isMenuOpen && matches.length > 0}
          aria-controls={isMenuOpen && matches.length > 0 ? listId : undefined}
          aria-activedescendant={
            isMenuOpen && matches[highlight] ? optionId(highlight) : undefined
          }
          aria-disabled={isBusy || undefined}
          readOnly={isBusy}
          value={text}
          placeholder={isBusy ? t('busy') : t('placeholder')}
          onChange={(event) => changeText(event.target.value)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ellipsis text-ink outline-none placeholder:text-muted"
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
    </div>
  )
}

export default React.memo(Composer)
