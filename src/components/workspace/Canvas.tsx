'use client'

import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import CanvasEmpty from '@/components/workspace/canvas/CanvasEmpty'
import CanvasHeader from '@/components/workspace/canvas/CanvasHeader'
import CanvasTabs from '@/components/workspace/canvas/CanvasTabs'
import GeneratingSkeleton from '@/components/workspace/canvas/GeneratingSkeleton'
import CanvasPane from '@/components/workspace/CanvasPane'
import ChatViewButton from '@/components/workspace/ChatViewButton'
import SettingsPopover from '@/components/workspace/SettingsPopover'
import { revealInStrip } from '@/components/workspace/shared'
import { useAnchorJump, type AnchorJump } from '@/hooks/use-anchor-jump'
import type { CanvasActions } from '@/hooks/use-copilot'
import {
  GENERATING_TAB,
  type ActiveTab,
  type CanvasState,
} from '@/lib/chat/tabs'
import type { ArtifactId } from '@/lib/content/schemas'

export type CanvasViews = Partial<Record<ArtifactId, ReactNode>>

type Props = {
  state: CanvasState
  views: CanvasViews
  actions: CanvasActions
  jump?: AnchorJump | null
  isWide?: boolean
  isChatHidden?: boolean
  footer?: ReactNode
}

const Canvas = ({
  state,
  views,
  actions,
  jump = null,
  isWide = false,
  isChatHidden = false,
  footer,
}: Props) => {
  const baseId = useId()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null)
  const shouldRefocus = useRef(false)
  const { tabs, active, generating, seen } = state

  const tabId = (tab: ActiveTab) => `${baseId}-tab-${tab}`
  const panelId = `${baseId}-panel`
  const reopenId = `${baseId}-reopen`

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [active])

  // After the scroll-to-top effect, so a citation lands on its anchor
  useAnchorJump(scrollRoot, active, jump)

  const attachScroll = useCallback((node: HTMLDivElement | null) => {
    scrollRef.current = node
    setScrollRoot(node)
  }, [])

  useEffect(() => {
    const tab = active && document.getElementById(`${baseId}-tab-${active}`)
    const strip = tab && tab.closest('[role="tablist"]')
    if (tab && strip && tab.parentElement)
      revealInStrip(tab.parentElement, strip)
  }, [active, baseId])

  useEffect(() => {
    if (!shouldRefocus.current) return
    shouldRefocus.current = false
    const target = active ? `${baseId}-tab-${active}` : `${baseId}-reopen`
    document.getElementById(target)?.focus()
  }, [state, active, baseId])

  const handleClose = (id: ArtifactId) => {
    shouldRefocus.current = true
    actions.close(id)
  }

  const tabRow = (
    <CanvasTabs
      tabs={tabs}
      active={active}
      generating={generating}
      panelId={panelId}
      tabId={tabId}
      onActivate={actions.activate}
      onClose={handleClose}
      leading={isChatHidden && <ChatViewButton mode="show" />}
      trailing={isChatHidden && <SettingsPopover variant="icon" />}
    />
  )

  if (active === null) {
    return (
      <CanvasPane
        ref={attachScroll}
        isWide={isWide}
        footer={footer}
        top={isChatHidden && tabRow}
      >
        <CanvasEmpty seen={seen} firstId={reopenId} onReopen={actions.open} />
      </CanvasPane>
    )
  }

  const isGenerating = active === GENERATING_TAB

  return (
    <CanvasPane
      ref={attachScroll}
      isWide={isWide}
      footer={footer}
      top={
        <>
          {tabRow}
          <CanvasHeader
            active={active}
            generating={generating}
            onShowEverything={() => actions.open('everything')}
          />
        </>
      }
      bodyProps={{
        role: 'tabpanel',
        id: panelId,
        'aria-labelledby': tabId(active),
        'aria-busy': isGenerating || undefined,
      }}
    >
      {isGenerating ? (
        <GeneratingSkeleton artifact={generating} />
      ) : (
        views[active]
      )}
    </CanvasPane>
  )
}

export default React.memo(Canvas)
