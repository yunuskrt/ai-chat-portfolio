'use client'

import React, {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { useTranslations } from 'next-intl'
import {
  DEFAULT_SPLIT,
  SHARE_PROPERTY,
  fromKey,
  fromPointer,
  renderedShare,
  shareToCss,
  type SplitBounds,
  type SplitState,
} from '@/lib/layout/split'

type Props = {
  split: SplitState
  controls: string
  onCommit: (next: SplitState) => void
}

const DRAG_ATTRIBUTE = 'data-split-drag'

const getRow = (handle: HTMLElement | null) =>
  handle?.closest<HTMLElement>('[data-split-row]') ?? null

// Minimums come from the --container-* tokens, so they track font size
const readBounds = (row: HTMLElement): SplitBounds => {
  const root = getComputedStyle(document.documentElement)
  const rem = parseFloat(root.fontSize)
  const tokenPx = (name: string) =>
    parseFloat(root.getPropertyValue(name)) * rem
  return {
    row: row.getBoundingClientRect().width,
    chatMin: tokenPx('--container-chat-min'),
    canvasMin: tokenPx('--container-canvas-min'),
  }
}

// Mirrors a drag onto the row directly, so the workspace doesn't re-render
const paint = (row: HTMLElement, state: SplitState) => {
  row.style.setProperty(SHARE_PROPERTY, shareToCss(state.share))
  if (state.collapsed) row.dataset.collapsed = state.collapsed
  else delete row.dataset.collapsed
}

type Drag = {
  offset: number
  left: number
  bounds: SplitBounds
  // Stays null until the pointer moves, so a click commits nothing
  state: SplitState | null
}

const SplitDivider = ({ split, controls, onCommit }: Props) => {
  const t = useTranslations('workspace.split')
  const handle = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const [bounds, setBounds] = useState<SplitBounds | null>(null)

  useEffect(() => {
    const row = getRow(handle.current)
    if (!row) return
    const observer = new ResizeObserver(() => setBounds(readBounds(row)))
    observer.observe(row)
    return () => observer.disconnect()
  }, [])

  const percent = Math.round(
    (bounds ? renderedShare(split, bounds) : split.share) * 100,
  )
  const valueText =
    split.collapsed === 'chat'
      ? t('chatHidden')
      : split.collapsed === 'canvas'
        ? t('canvasHidden')
        : t('value', { percent })

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const row = getRow(event.currentTarget)
    if (!row || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const box = event.currentTarget.getBoundingClientRect()
    drag.current = {
      offset: event.clientX - (box.left + box.width / 2),
      left: row.getBoundingClientRect().left,
      bounds: readBounds(row),
      state: null,
    }
    document.documentElement.setAttribute(DRAG_ATTRIBUTE, '')
    event.currentTarget.dataset.dragging = ''
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const row = getRow(event.currentTarget)
    if (!row || !drag.current) return
    const { offset, left, bounds: box } = drag.current
    drag.current.state = fromPointer(event.clientX - offset - left, box)
    paint(row, drag.current.state)
  }

  // pointerup ends a drag before any dblclick; a lost capture is a fallback
  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const { state } = drag.current
    drag.current = null
    document.documentElement.removeAttribute(DRAG_ATTRIBUTE)
    delete event.currentTarget.dataset.dragging
    if (state) onCommit(state)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const row = getRow(event.currentTarget)
    if (!row) return
    const next = fromKey(event.key, event.shiftKey, readBounds(row), split)
    if (!next) return
    event.preventDefault()
    onCommit(next)
  }

  return (
    <div className="relative z-10 hidden w-0 shrink-0 @split:block">
      <div
        ref={handle}
        role="separator"
        aria-orientation="vertical"
        aria-controls={controls}
        aria-label={t('resize')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={valueText}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onLostPointerCapture={onPointerEnd}
        onDoubleClick={() => onCommit(DEFAULT_SPLIT)}
        onKeyDown={onKeyDown}
        className="group/divider absolute inset-y-0 left-0 w-2 -translate-x-1/2 cursor-col-resize touch-none group-data-[collapsed=canvas]/split:-translate-x-full group-data-[collapsed=canvas]/split:cursor-w-resize group-data-[collapsed=chat]/split:translate-x-0 group-data-[collapsed=chat]/split:cursor-e-resize focus-visible:-outline-offset-2 pointer-coarse:w-11"
      >
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line transition-[background-color] duration-(--duration-fast) group-hover/divider:w-0.5 group-hover/divider:bg-line-strong group-data-dragging/divider:w-0.5 group-data-dragging/divider:bg-line-strong group-data-[collapsed=canvas]/split:right-0 group-data-[collapsed=canvas]/split:left-auto group-data-[collapsed=canvas]/split:translate-x-0 group-data-[collapsed=chat]/split:left-0 group-data-[collapsed=chat]/split:translate-x-0" />
      </div>
    </div>
  )
}

export default SplitDivider
