'use client'

import React from 'react'
import { PanelLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import {
  ICON_STROKE_WIDTH,
  type ChatViewMode,
} from '@/components/workspace/shared'
import { useIsApple } from '@/hooks/use-is-apple'
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'

type Props = {
  mode: ChatViewMode
}

const LABELS = { hide: 'hideChat', show: 'showChat' } as const

const ChatViewButton = ({ mode }: Props) => {
  const t = useTranslations('workspace.view')
  const workspace = useWorkspaceActions()
  const isApple = useIsApple()

  if (!workspace) return null
  const label = t(LABELS[mode])

  return (
    <Tooltip label={`${label} · ${isApple ? '⌘\\' : 'Ctrl+\\'}`}>
      <Button
        variant="icon"
        data-chat-view={mode}
        aria-label={label}
        onClick={() => workspace.toggleView('chat')}
      >
        <PanelLeft
          aria-hidden
          className="size-4"
          strokeWidth={ICON_STROKE_WIDTH}
        />
      </Button>
    </Tooltip>
  )
}

export default ChatViewButton
