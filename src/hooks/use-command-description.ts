'use client'

import { useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useArtifactTitle } from '@/hooks/use-artifact-title'
import type { SlashCommand } from '@/lib/chat/commands'

// The translated text beside a command in the slash menu and help list
export const useCommandDescription = () => {
  const t = useTranslations()
  const title = useArtifactTitle()

  return useCallback(
    (command: SlashCommand) => {
      switch (command.kind) {
        case 'intent':
          return title(command.artifact)
        case 'cv':
          return t('chat.slash.cv')
        case 'help':
          return t('chat.slash.help')
        case 'theme':
          return t('chat.slash.theme', {
            name: t(`workspace.theme.${command.theme}`),
          })
        case 'lang':
          return t('chat.slash.lang', {
            name: t(`workspace.language.names.${command.locale}`),
          })
      }
    },
    [t, title],
  )
}
