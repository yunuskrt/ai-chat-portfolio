'use client'

import React, { type ReactNode } from 'react'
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
    <SplitLayout
      chat={chat}
      canvas={<Canvas state={canvas} views={views} actions={actions} />}
    />
  )
}

export default Workspace
