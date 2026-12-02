'use client'

import React from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  PopoverClose,
  PopoverPopup,
  PopoverRoot,
  PopoverTrigger,
} from '@/components/ui/popover'
import LanguageSwitcher from '@/components/workspace/header/LanguageSwitcher'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'

type Props = {}

const TRIGGER =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-line-strong bg-pane text-ink transition-[color,background-color] duration-(--duration-fast) hover:bg-soft pointer-coarse:size-11'

const GROUP_LABEL = 'mb-1.5 text-xs font-medium text-muted'

const ACTION_ROW =
  'flex h-11 w-full items-center justify-between gap-3 rounded-sm px-2 text-left text-ui font-medium text-ink transition-[color,background-color] duration-(--duration-fast) hover:bg-soft'

const COMMAND_HINT = 'shrink-0 font-mono text-xs text-muted'

const SettingsPopover = ({}: Props) => {
  const t = useTranslations('workspace')
  const workspace = useWorkspaceActions()

  return (
    <PopoverRoot>
      <PopoverTrigger className={TRIGGER} aria-label={t('header.settings')}>
        <SlidersHorizontal
          aria-hidden
          className="size-4.5"
          strokeWidth={ICON_STROKE_WIDTH}
        />
      </PopoverTrigger>
      <PopoverPopup className="w-[min(20rem,calc(100vw-2rem))]">
        <p className={GROUP_LABEL}>{t('language.label')}</p>
        <LanguageSwitcher fullWidth />
        <p className={`${GROUP_LABEL} mt-4`}>{t('theme.label')}</p>
        <ThemeToggle showLabels />
        <div className="my-3 h-px bg-line" />
        <PopoverClose
          className={ACTION_ROW}
          onClick={() => workspace?.open('everything')}
        >
          <span className="truncate">{t('header.showEverything')}</span>
          <span aria-hidden className={COMMAND_HINT}>
            /all
          </span>
        </PopoverClose>
        <PopoverClose
          className={ACTION_ROW}
          onClick={() => workspace?.open('contact')}
        >
          <span className="truncate">{t('header.contact')}</span>
          <span aria-hidden className={COMMAND_HINT}>
            /contact
          </span>
        </PopoverClose>
      </PopoverPopup>
    </PopoverRoot>
  )
}

export default SettingsPopover
