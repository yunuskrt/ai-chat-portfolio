import React, { type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { useTranslations } from 'next-intl'
import { SCROLL_REGION } from '@/components/workspace/styles'

type Props = {
  top?: ReactNode
  bodyProps?: HTMLAttributes<HTMLDivElement>
  ref?: Ref<HTMLDivElement>
  isWide?: boolean
  footer?: ReactNode
  children?: ReactNode
}

// A view toggle eases the column with the panes; other changes snap
const COLUMN_MOTION =
  '@split:group-data-motion/split:transition-[max-width] @split:group-data-motion/split:duration-(--duration-view) @split:group-data-motion/split:ease-(--ease-standard)'

const CanvasPane = ({
  top,
  bodyProps,
  ref,
  isWide = false,
  footer,
  children,
}: Props) => {
  const t = useTranslations('workspace.panes')

  return (
    <section
      aria-label={t('canvas')}
      className="relative flex w-full min-w-0 flex-col bg-ground"
    >
      {top}
      <div ref={ref} tabIndex={0} className={SCROLL_REGION} {...bodyProps}>
        <div
          className={`@container/column mx-auto flex flex-col gap-4 px-8 py-7 ${
            isWide ? 'max-w-canvas-wide' : 'max-w-reading'
          } ${footer ? 'pb-28' : ''} ${COLUMN_MOTION}`}
        >
          {children}
        </div>
      </div>
      {footer && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-5">
          <div className="pointer-events-auto mx-auto max-w-floating">
            {footer}
          </div>
        </div>
      )}
    </section>
  )
}

export default CanvasPane
