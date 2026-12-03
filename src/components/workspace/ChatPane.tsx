import React, { type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import ChatViewButton from '@/components/workspace/ChatViewButton'
import SettingsPopover from '@/components/workspace/SettingsPopover'
import { SCROLL_REGION } from '@/components/workspace/styles'

type Props = {
  children?: ReactNode
  footer?: ReactNode
}

// A wide chat keeps messages and composer in the 760px reading column
const COLUMN = 'mx-auto w-full max-w-reading'

const ChatPane = ({ children, footer }: Props) => {
  const t = useTranslations('workspace.panes')

  return (
    <section
      aria-label={t('chat')}
      className="flex w-full min-w-0 flex-col bg-pane"
    >
      {/* Same height as the canvas tab row, so the panes share a top edge */}
      <div className="hidden min-h-11 shrink-0 items-center justify-between border-b border-line px-3 @split:flex">
        <ChatViewButton mode="hide" />
        <SettingsPopover variant="icon" />
      </div>
      <div
        role="region"
        aria-label={t('messages')}
        tabIndex={0}
        className={`flex flex-col ${SCROLL_REGION}`}
      >
        <div className={`mt-auto ${COLUMN}`}>{children}</div>
      </div>
      {footer && <div className={`shrink-0 ${COLUMN}`}>{footer}</div>}
    </section>
  )
}

export default ChatPane
