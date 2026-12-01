import React, { type ReactNode } from 'react'

type Props = {
  chat: ReactNode
  canvas: ReactNode
}

const SplitLayout = ({ chat, canvas }: Props) => {
  return (
    <main className="flex min-h-0 flex-1">
      <div className="flex w-full min-w-0 shrink-0 @split:w-2/5 @split:max-w-chat @split:min-w-chat-min">
        {chat}
      </div>
      <div className="hidden min-w-0 flex-1 @split:flex">{canvas}</div>
    </main>
  )
}

export default SplitLayout
