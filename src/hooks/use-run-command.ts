'use client'

import { useCallback } from 'react'
import { useSwitchLocale } from '@/hooks/use-switch-locale'
import { setThemePreference } from '@/hooks/use-theme-preference'
import {
  askForHelp,
  askForIntent,
  type AskRequest,
  type SubmitScript,
} from '@/lib/chat/ask'
import type { SlashCommand } from '@/lib/chat/commands'

type Options = {
  chat: SubmitScript
  cv: string
  isBusy: boolean
  onAsk: (request: AskRequest) => void
}

const downloadFile = (href: string) => {
  const link = document.createElement('a')
  link.href = href
  link.download = ''
  link.click()
}

// One runner for the slash menu, typed commands and the help list
export const useRunCommand = ({ chat, cv, isBusy, onAsk }: Options) => {
  const switchLocale = useSwitchLocale()

  return useCallback(
    (command: SlashCommand) => {
      if (isBusy) return
      switch (command.kind) {
        case 'intent': {
          const intent = chat.intents.find(({ id }) => id === command.intentId)
          if (intent) onAsk(askForIntent(command.command, intent))
          return
        }
        case 'help':
          onAsk(askForHelp(command.command, chat.help))
          return
        case 'cv':
          downloadFile(cv)
          return
        case 'theme':
          setThemePreference(command.theme)
          return
        case 'lang':
          switchLocale(command.locale)
          return
      }
    },
    [chat, cv, isBusy, onAsk, switchLocale],
  )
}
