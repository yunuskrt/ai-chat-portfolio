'use client'

import React from 'react'
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  SEGMENTED_GROUP,
  SEGMENTED_GROUP_FULL,
  SEGMENTED_ITEM,
  SEGMENTED_ITEM_FULL,
  SEGMENTED_ITEM_OFF,
  SEGMENTED_ITEM_ON,
} from '@/components/workspace/styles'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { useThemePreference } from '@/hooks/use-theme-preference'
import type { ThemePreference } from '@/lib/theme/preference'

type Props = {
  showLabels?: boolean
}

const OPTIONS: { value: ThemePreference; Icon: LucideIcon }[] = [
  { value: 'system', Icon: Monitor },
  { value: 'light', Icon: Sun },
  { value: 'dark', Icon: Moon },
]

const ICON_ONLY_ITEM = 'w-8.5 pointer-coarse:w-11'

const ThemeToggle = ({ showLabels = false }: Props) => {
  const t = useTranslations('workspace.theme')
  const [preference, setPreference] = useThemePreference()

  return (
    <div
      role="group"
      aria-label={t('label')}
      className={`${SEGMENTED_GROUP} ${showLabels ? SEGMENTED_GROUP_FULL : ''}`}
    >
      {OPTIONS.map(({ value, Icon }) => {
        const isPressed = preference === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isPressed}
            aria-label={showLabels ? undefined : t(value)}
            onClick={() => setPreference(value)}
            className={`${SEGMENTED_ITEM} ${
              showLabels ? SEGMENTED_ITEM_FULL : ICON_ONLY_ITEM
            } ${isPressed ? SEGMENTED_ITEM_ON : SEGMENTED_ITEM_OFF}`}
          >
            <Icon
              aria-hidden
              className="size-4"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            {showLabels && <span className="truncate">{t(value)}</span>}
          </button>
        )
      })}
    </div>
  )
}

export default ThemeToggle
