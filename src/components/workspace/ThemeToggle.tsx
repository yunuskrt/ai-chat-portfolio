'use client'

import React from 'react'
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useThemePreference } from '@/hooks/use-theme-preference'
import type { ThemePreference } from '@/lib/theme/preference'

type Props = {}

const ICON_STROKE_WIDTH = 1.75

const OPTIONS: { value: ThemePreference; Icon: LucideIcon }[] = [
  { value: 'system', Icon: Monitor },
  { value: 'light', Icon: Sun },
  { value: 'dark', Icon: Moon },
]

const BUTTON_CLASSES =
  'inline-flex size-8.5 items-center justify-center rounded-sm transition-[color,background-color] duration-(--duration-fast) pointer-coarse:size-11'

const ThemeToggle = ({}: Props) => {
  const t = useTranslations('workspace.theme')
  const [preference, setPreference] = useThemePreference()

  return (
    <div
      role="group"
      aria-label={t('label')}
      className="inline-flex gap-0.5 rounded-md border border-line bg-soft p-0.5"
    >
      {OPTIONS.map(({ value, Icon }) => {
        const isPressed = preference === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isPressed}
            aria-label={t(value)}
            onClick={() => setPreference(value)}
            className={`${BUTTON_CLASSES} ${
              isPressed
                ? 'bg-card text-ink shadow-1'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Icon
              aria-hidden
              className="size-4"
              strokeWidth={ICON_STROKE_WIDTH}
            />
          </button>
        )
      })}
    </div>
  )
}

export default ThemeToggle
