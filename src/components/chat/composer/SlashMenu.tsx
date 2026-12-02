import React from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import CommandRow from '@/components/chat/composer/slash-menu/CommandRow'
import type { SlashCommand } from '@/lib/chat/commands'

type Props = {
  id: string
  query: string
  commands: SlashCommand[]
  highlight: number
  optionId: (index: number) => string
  onHover: (index: number) => void
  onRun: (command: SlashCommand) => void
}

const SlashMenu = ({
  id,
  query,
  commands,
  highlight,
  optionId,
  onHover,
  onRun,
}: Props) => {
  const t = useTranslations()
  const format = useFormatter()

  return (
    // Keeps focus in the input when a row is clicked
    <div
      onMouseDown={(event) => event.preventDefault()}
      className="absolute inset-x-0 bottom-full z-10 mb-2 rounded-lg border border-line bg-card p-1.5 text-ink shadow-2"
    >
      {commands.length === 0 ? (
        <p className="px-3 py-2.5 text-ui text-ink">
          {t.rich('chat.slash.noMatch', {
            command: query,
            code: (chunks) => <code className="font-mono">{chunks}</code>,
          })}
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between px-3 pt-1.5 pb-1 text-xs text-muted">
            <span>{t('chat.slash.title')}</span>
            <span aria-hidden>{format.number(commands.length)}</span>
          </div>
          <ul
            id={id}
            role="listbox"
            aria-label={t('chat.slash.title')}
            className="max-h-[min(22rem,50dvh)] overflow-y-auto"
          >
            {commands.map((command, index) => (
              <CommandRow
                key={command.command}
                id={optionId(index)}
                command={command.command}
                description={
                  command.kind === 'cv'
                    ? t('chat.slash.cv')
                    : t(`workspace.artifacts.${command.artifact}`)
                }
                isHighlighted={index === highlight}
                onHover={() => onHover(index)}
                onRun={() => onRun(command)}
              />
            ))}
          </ul>
          <p
            aria-hidden
            className="mt-1 flex gap-4 border-t border-line px-3 pt-2 pb-1 font-mono text-xs text-muted pointer-coarse:hidden"
          >
            <span>{`↑↓ ${t('chat.slash.move')}`}</span>
            <span>{`↵ ${t('chat.slash.run')}`}</span>
            <span>{`esc ${t('chat.slash.close')}`}</span>
          </p>
        </>
      )}
    </div>
  )
}

export default SlashMenu
