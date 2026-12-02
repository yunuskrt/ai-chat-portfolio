import React, { type CSSProperties, type ReactNode } from 'react'
import SplitDivider from '@/components/workspace/split-layout/SplitDivider'
import { SHARE_PROPERTY, shareToCss, type SplitState } from '@/lib/layout/split'

type Props = {
  chat: ReactNode
  canvas: ReactNode
  split: SplitState
  onSplit: (next: SplitState) => void
}

const CHAT_SLOT_ID = 'workspace-chat'

// Chat share of the row, held between the chat and canvas minimums
const CHAT_WIDTH =
  '@split:w-[clamp(var(--container-chat-min),var(--chat-share),calc(100%_-_var(--container-canvas-min)))]'

const SplitLayout = ({ chat, canvas, split, onSplit }: Props) => {
  const style = { [SHARE_PROPERTY]: shareToCss(split.share) } as CSSProperties

  return (
    <main
      data-split-row
      data-collapsed={split.collapsed ?? undefined}
      style={style}
      className="group/split flex min-h-0 flex-1"
    >
      <div
        id={CHAT_SLOT_ID}
        className={`flex w-full min-w-0 shrink-0 ${CHAT_WIDTH} @split:group-data-[collapsed=canvas]/split:w-full @split:group-data-[collapsed=chat]/split:hidden`}
      >
        {chat}
      </div>
      <SplitDivider split={split} controls={CHAT_SLOT_ID} onCommit={onSplit} />
      <div className="hidden min-w-0 flex-1 @split:flex @split:group-data-[collapsed=canvas]/split:hidden">
        {canvas}
      </div>
    </main>
  )
}

export default SplitLayout
