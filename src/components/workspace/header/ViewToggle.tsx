'use client'

import React, { useId } from 'react'
import { FileCode2, MessageSquare, type LucideIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Tooltip } from '@/components/ui/tooltip'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import {
  SEGMENTED_GROUP,
  SEGMENTED_ITEM,
  SEGMENTED_ITEM_OFF,
  SEGMENTED_ITEM_ON,
} from '@/components/workspace/styles'
import { useIsApple } from '@/hooks/use-is-apple'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'
import type { SplitPane } from '@/lib/layout/split'
import { isLastOn, isPaneOn } from '@/lib/layout/view'

type Props = {}

const OPTIONS: {
  pane: SplitPane
  label: 'chat' | 'artifact'
  Icon: LucideIcon
  shift: boolean
}[] = [
  { pane: 'chat', label: 'chat', Icon: MessageSquare, shift: false },
  { pane: 'canvas', label: 'artifact', Icon: FileCode2, shift: true },
]

const shortcutText = (isApple: boolean, shift: boolean) =>
  isApple ? `⌘${shift ? '⇧' : ''}\\` : `Ctrl+${shift ? 'Shift+' : ''}\\`

const ViewToggle = ({}: Props) => {
  const t = useTranslations('workspace.view')
  const workspace = useWorkspaceActions()
  const isApple = useIsApple()
  const lastOnId = useId()

  if (!workspace) return null
  const { view, toggleView } = workspace

  return (
    <div role="group" aria-label={t('label')} className="hidden @split:block">
      <div className={SEGMENTED_GROUP}>
        {OPTIONS.map(({ pane, label, Icon, shift }) => {
          const isPressed = isPaneOn(view, pane)
          const isLast = isLastOn(view, pane)
          return (
            <Tooltip
              key={pane}
              label={`${t(label)} · ${shortcutText(isApple, shift)}`}
            >
              <button
                type="button"
                data-view-toggle={pane}
                aria-label={t(label)}
                aria-pressed={isPressed}
                aria-disabled={isLast || undefined}
                aria-describedby={isLast ? lastOnId : undefined}
                onClick={() => toggleView(pane)}
                className={`${SEGMENTED_ITEM} w-8.5 aria-disabled:cursor-default ${
                  isPressed ? SEGMENTED_ITEM_ON : SEGMENTED_ITEM_OFF
                }`}
              >
                <Icon
                  aria-hidden
                  className="size-4"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              </button>
            </Tooltip>
          )
        })}
      </div>
      <span id={lastOnId} hidden>
        {t('lastOn')}
      </span>
    </div>
  )
}

export default ViewToggle
