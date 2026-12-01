'use client'

import React, { type ReactNode } from 'react'
import ArtifactSheet from '@/components/workspace/ArtifactSheet'
import Canvas, { type CanvasViews } from '@/components/workspace/Canvas'
import SplitLayout from '@/components/workspace/SplitLayout'
import { useCanvasTabs } from '@/hooks/use-canvas-tabs'

type Props = {
  chat: ReactNode
  views: CanvasViews
}

const Workspace = ({ chat, views }: Props) => {
  const [canvas, actions] = useCanvasTabs()

  return (
    <>
      <SplitLayout
        chat={chat}
        canvas={<Canvas state={canvas} views={views} actions={actions} />}
      />
      <ArtifactSheet
        sheet={canvas.sheet}
        tabs={canvas.tabs}
        views={views}
        onSwitch={actions.openSheet}
        onClose={actions.closeSheet}
      />
    </>
  )
}

export default Workspace
