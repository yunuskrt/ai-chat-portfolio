'use client'

import React, { useId, useRef, useState } from 'react'
import { Settings } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { buttonClasses } from '@/components/ui/button'
import {
  PopoverClose,
  PopoverPopup,
  PopoverRoot,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import LanguageSelect from '@/components/workspace/settings-popover/LanguageSelect'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  variant: 'icon' | 'bordered'
  hasShortcuts?: boolean
}

const TRIGGERS: Record<Props['variant'], string> = {
  icon: buttonClasses('icon'),
  bordered:
    'inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-line-strong bg-pane text-ink transition-[color,background-color] duration-(--duration-fast) hover:bg-soft pointer-coarse:size-11',
}

const ROW = 'flex min-h-11 items-center justify-between gap-4'

const ROW_LABEL = 'min-w-0 truncate text-ui font-medium text-ink'

const HAIRLINE = 'my-2 h-px bg-line'

const ACTION_ROW =
  'flex h-11 w-full items-center justify-between gap-3 rounded-sm px-2 text-left text-ui font-medium text-ink transition-[color,background-color] duration-(--duration-fast) hover:bg-soft'

const COMMAND_HINT = 'shrink-0 font-mono text-xs text-muted'

const SettingsPopover = ({ variant, hasShortcuts = false }: Props) => {
  const t = useTranslations('workspace')
  const workspace = useWorkspaceActions()
  const languageId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)

  // The row goes away with the popover, so the sheet returns to the gear
  const openArtifact = (artifact: ArtifactId) => {
    trigger.current?.focus()
    workspace?.open(artifact)
  }

  return (
    <PopoverRoot open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip label={t('settings')}>
        <PopoverTrigger
          ref={trigger}
          className={TRIGGERS[variant]}
          aria-label={t('settings')}
        >
          <Settings
            aria-hidden
            className={variant === 'icon' ? 'size-4' : 'size-4.5'}
            strokeWidth={ICON_STROKE_WIDTH}
          />
        </PopoverTrigger>
      </Tooltip>
      <PopoverPopup
        label={t('settings')}
        className="w-[min(20rem,calc(100vw-2rem))]"
      >
        <div className={ROW}>
          <p className={ROW_LABEL}>{t('theme.label')}</p>
          <ThemeToggle />
        </div>
        <div className={HAIRLINE} />
        <div className={ROW}>
          <p id={languageId} className={ROW_LABEL}>
            {t('language.label')}
          </p>
          {/* Closed first: the kept-alive old page would hold it open */}
          <LanguageSelect
            labelledBy={languageId}
            onSwitch={() => setIsOpen(false)}
          />
        </div>
        {hasShortcuts && (
          <>
            <div className={HAIRLINE} />
            <PopoverClose
              className={ACTION_ROW}
              onClick={() => openArtifact('everything')}
            >
              <span className="truncate">{t('header.showEverything')}</span>
              <span aria-hidden className={COMMAND_HINT}>
                /all
              </span>
            </PopoverClose>
            <PopoverClose
              className={ACTION_ROW}
              onClick={() => openArtifact('contact')}
            >
              <span className="truncate">{t('header.contact')}</span>
              <span aria-hidden className={COMMAND_HINT}>
                /contact
              </span>
            </PopoverClose>
          </>
        )}
      </PopoverPopup>
    </PopoverRoot>
  )
}

export default SettingsPopover
