'use client'

import {
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react'
import { useLocale } from 'next-intl'
import { useRunCommand } from '@/hooks/use-run-command'
import { useSlashShortcut } from '@/hooks/use-slash-shortcut'
import { planSubmit, type AskRequest, type SubmitScript } from '@/lib/chat/ask'
import {
  filterCommands,
  isSlashQuery,
  listCommands,
  moveHighlight,
  type SlashCommand,
} from '@/lib/chat/commands'

type Options = {
  chat: SubmitScript
  cv: string
  isBusy: boolean
  isShortcutOn: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onAsk: (request: AskRequest) => void
  onAskModel: (text: string) => void
  onReveal?: () => void
}

// Input, slash menu and submit shared by the chat and floating composers
export const useComposer = ({
  chat,
  cv,
  isBusy,
  isShortcutOn,
  inputRef,
  onAsk,
  onAskModel,
  onReveal,
}: Options) => {
  const locale = useLocale()
  const listId = useId()
  const inputId = `${listId}-input`
  const [text, setText] = useState('')
  const [highlight, setHighlight] = useState(0)
  const [isDismissed, setDismissed] = useState(false)
  const [hasFocus, setFocus] = useState(false)

  useSlashShortcut(inputRef, isShortcutOn, onReveal)
  const run = useRunCommand({ chat, cv, isBusy, onAsk })

  const commands = useMemo(
    () => listCommands(chat.intents, locale),
    [chat.intents, locale],
  )
  const matches = useMemo(
    () => filterCommands(commands, text),
    [commands, text],
  )
  const isMenuOpen = hasFocus && !isBusy && !isDismissed && isSlashQuery(text)
  const hasOptions = isMenuOpen && matches.length > 0
  const optionId = (index: number) => `${listId}-${index}`

  const changeText = (value: string) => {
    setText(value)
    setHighlight(0)
    setDismissed(false)
  }

  const runCommand = (command: SlashCommand) => {
    if (isBusy) return
    changeText('')
    run(command)
  }

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    inputRef.current?.focus()
    if (isBusy) return
    const plan = planSubmit(text, chat, locale)
    if (plan.kind === 'none') return
    changeText('')
    switch (plan.kind) {
      case 'command':
        return run(plan.command)
      case 'ask':
        return onAsk(plan.request)
      case 'model':
        return onAskModel(plan.text)
    }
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
    } else if (
      event.key === 'Tab' &&
      !event.shiftKey &&
      current &&
      current.command !== text
    ) {
      event.preventDefault()
      changeText(current.command)
    }
  }

  const openMenu = () => {
    changeText('/')
    inputRef.current?.focus()
  }

  const focusProps = {
    onFocus: () => setFocus(true),
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false)
    },
  }

  const inputProps = {
    ref: inputRef,
    id: inputId,
    type: 'text',
    role: 'combobox',
    autoComplete: 'off',
    enterKeyHint: 'send',
    'aria-autocomplete': 'list',
    'aria-expanded': hasOptions,
    'aria-controls': hasOptions ? listId : undefined,
    'aria-activedescendant':
      isMenuOpen && matches[highlight] ? optionId(highlight) : undefined,
    'aria-disabled': isBusy || undefined,
    readOnly: isBusy,
    value: text,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      changeText(event.target.value),
    onKeyDown,
  } as const

  const menuProps = {
    id: listId,
    query: text,
    commands: matches,
    highlight,
    optionId,
    onHover: setHighlight,
    onRun: runCommand,
  }

  return {
    inputId,
    isMenuOpen,
    focusProps,
    inputProps,
    menuProps,
    submit,
    openMenu,
  }
}
