'use client'

import React, { useEffect, useId, useRef, type ReactNode } from 'react'
import CanvasEmpty from '@/components/workspace/canvas/CanvasEmpty'
import CanvasHeader from '@/components/workspace/canvas/CanvasHeader'
import CanvasTabs from '@/components/workspace/canvas/CanvasTabs'
import GeneratingSkeleton from '@/components/workspace/canvas/GeneratingSkeleton'
import CanvasPane from '@/components/workspace/CanvasPane'
import type { CanvasActions } from '@/hooks/use-canvas-tabs'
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
}

const Canvas = ({ state, views, actions }: Props) => {
  const baseId = useId()
  const scrollRef = useRef<HTMLDivElement>(null)
  const shouldRefocus = useRef(false)
  const { tabs, active, generating, seen } = state

  const tabId = (tab: ActiveTab) => `${baseId}-tab-${tab}`
  const panelId = `${baseId}-panel`
  const reopenId = `${baseId}-reopen`

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [active])

  useEffect(() => {
    const tab = active && document.getElementById(`${baseId}-tab-${active}`)
    const strip = tab && tab.closest('[role="tablist"]')
    if (!tab || !strip || !tab.parentElement) return
    const box = tab.parentElement.getBoundingClientRect()
    const view = strip.getBoundingClientRect()
    if (box.left < view.left) strip.scrollBy({ left: box.left - view.left })
    else if (box.right > view.right)
      strip.scrollBy({ left: box.right - view.right })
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

  if (active === null) {
    return (
      <CanvasPane ref={scrollRef}>
        <CanvasEmpty seen={seen} firstId={reopenId} onReopen={actions.open} />
      </CanvasPane>
    )
  }

  const isGenerating = active === GENERATING_TAB

  return (
    <CanvasPane
      ref={scrollRef}
      top={
        <>
          <CanvasTabs
            tabs={tabs}
            active={active}
            generating={generating}
            panelId={panelId}
            tabId={tabId}
            onActivate={actions.activate}
            onClose={handleClose}
          />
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
      {isGenerating ? <GeneratingSkeleton /> : views[active]}
    </CanvasPane>
  )
}

export default Canvas
