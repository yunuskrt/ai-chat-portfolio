import React, { type CSSProperties, type ReactNode } from 'react'
import SplitDivider from '@/components/workspace/split-layout/SplitDivider'
import { SHARE_PROPERTY, shareToCss, type SplitState } from '@/lib/layout/split'
import type { ViewMotion } from '@/lib/layout/view'

type Props = {
  chat: ReactNode
  canvas: ReactNode
  split: SplitState
  motion: ViewMotion | null
  onSplit: (next: SplitState) => void
}

export const CHAT_SLOT_ID = 'workspace-chat'
export const CANVAS_SLOT_ID = 'workspace-canvas'

// Chat share of the row, held between the chat and canvas minimums
const CHAT_WIDTH =
  '@split:w-[clamp(var(--container-chat-min),var(--chat-share),calc(100%_-_var(--container-canvas-min)))]'

const CHAT_COLLAPSE =
  '@split:group-data-[collapsed=canvas]/split:w-full @split:group-data-[collapsed=chat]/split:hidden'

// Set on <html> by the pre-paint script until React renders the view
const CHAT_PRE_PAINT =
  '@split:in-data-[view=chat]:w-full @split:in-data-[view=artifact]:hidden'

const CANVAS_PRE_PAINT = '@split:in-data-[view=chat]:hidden'

// Only a view toggle eases the width; drags and opens stay instant
const SLOT_MOTION =
  '@split:group-data-motion/split:overflow-hidden @split:group-data-motion/split:transition-[width] @split:group-data-motion/split:duration-(--duration-view) @split:group-data-motion/split:ease-(--ease-standard)'

const CHAT_MOTION =
  '@split:group-data-[motion=hide-chat]/split:w-0 @split:group-data-[motion=hide-canvas]/split:w-full @split:group-data-[motion=show-chat]/split:starting:w-0 @split:group-data-[motion=show-chat]/split:*:animate-view-fade'

const CANVAS_MOTION =
  '@split:group-data-[motion=show-canvas]/split:*:animate-view-fade'

const SplitLayout = ({ chat, canvas, split, motion, onSplit }: Props) => {
  const style = { [SHARE_PROPERTY]: shareToCss(split.share) } as CSSProperties

  return (
    <main
      data-split-row
      data-collapsed={split.collapsed ?? undefined}
      data-motion={motion ?? undefined}
      style={style}
      className="group/split flex min-h-0 flex-1"
    >
      <div
        id={CHAT_SLOT_ID}
        className={`flex w-full min-w-0 shrink-0 ${CHAT_WIDTH} ${CHAT_COLLAPSE} ${CHAT_PRE_PAINT} ${SLOT_MOTION} ${CHAT_MOTION}`}
      >
        {chat}
      </div>
      <SplitDivider split={split} controls={CHAT_SLOT_ID} onCommit={onSplit} />
      <div
        id={CANVAS_SLOT_ID}
        className={`hidden min-w-0 flex-1 @split:flex @split:group-data-[collapsed=canvas]/split:hidden ${CANVAS_PRE_PAINT} ${SLOT_MOTION} ${CANVAS_MOTION}`}
      >
        {canvas}
      </div>
    </main>
  )
}

export default SplitLayout
