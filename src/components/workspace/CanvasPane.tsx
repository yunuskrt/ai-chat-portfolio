import React, { type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { useTranslations } from 'next-intl'
import { SCROLL_REGION } from '@/components/workspace/styles'

type Props = {
  top?: ReactNode
  bodyProps?: HTMLAttributes<HTMLDivElement>
  ref?: Ref<HTMLDivElement>
  children?: ReactNode
}

const CanvasPane = ({ top, bodyProps, ref, children }: Props) => {
  const t = useTranslations('workspace.panes')

  return (
    <section
      aria-label={t('canvas')}
      className="flex w-full min-w-0 flex-col bg-ground"
    >
      {top}
      <div ref={ref} tabIndex={0} className={SCROLL_REGION} {...bodyProps}>
        <div className="mx-auto flex max-w-reading flex-col gap-4 px-8 py-7">
          {children}
        </div>
      </div>
    </section>
  )
}

export default CanvasPane
