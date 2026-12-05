import React from 'react'
import { Button as BaseButton } from '@base-ui/react/button'
import { useTranslations } from 'next-intl'
import { useCommandDescription } from '@/hooks/use-command-description'
import type { SlashCommand } from '@/lib/chat/commands'

type Props = {
  commands: SlashCommand[]
  isBusy: boolean
  onRun: (command: SlashCommand) => void
}

const ROW =
  'flex min-h-9.5 w-full items-center gap-3 border-t border-line px-3 py-1.5 text-left transition-[color,background-color] duration-(--duration-fast) select-none first:rounded-t-lg first:border-t-0 last:rounded-b-lg hover:not-data-disabled:bg-soft data-disabled:cursor-not-allowed data-disabled:text-muted pointer-coarse:min-h-11'

const CommandList = ({ commands, isBusy, onRun }: Props) => {
  const t = useTranslations('chat.slash')
  const describe = useCommandDescription()

  return (
    <div
      role="group"
      aria-label={t('title')}
      className="flex flex-col rounded-lg border border-line bg-pane"
    >
      {commands.map((command) => (
        <BaseButton
          key={command.command}
          disabled={isBusy}
          focusableWhenDisabled
          onClick={() => onRun(command)}
          className={ROW}
        >
          <span className="w-28 shrink-0 font-mono text-sm text-accent-text">
            {command.command}
          </span>
          <span className="min-w-0 flex-1 text-ui text-ink">
            {describe(command)}
          </span>
        </BaseButton>
      ))}
    </div>
  )
}

export default CommandList
