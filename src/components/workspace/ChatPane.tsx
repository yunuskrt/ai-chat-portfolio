import React, { type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { SCROLL_REGION } from '@/components/workspace/styles'

type Props = {
  contextBar: ReactNode
  children?: ReactNode
  footer?: ReactNode
}

const ChatPane = ({ contextBar, children, footer }: Props) => {
  const t = useTranslations('workspace.panes')

  return (
    <section
      aria-label={t('chat')}
      className="flex w-full min-w-0 flex-col bg-pane @split:border-r @split:border-line"
    >
      {contextBar}
      <div
        role="region"
        aria-label={t('messages')}
        tabIndex={0}
        className={`flex flex-col ${SCROLL_REGION}`}
      >
        <div className="mt-auto">{children}</div>
      </div>
      {footer && <div className="shrink-0">{footer}</div>}
    </section>
  )
}

export default ChatPane
