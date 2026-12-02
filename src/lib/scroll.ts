import { scrollBehavior } from '@/lib/motion'

// Room above the anchor so a citation ring isn't clipped by the edge
const ANCHOR_GAP_PX = 16

const getScrollParent = (element: Element): Element | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') return node
  }
  return null
}

// Browser only: call from event handlers and effects
export const scrollToAnchor = (
  root: ParentNode,
  anchor: string,
): HTMLElement | null => {
  const target = root.querySelector<HTMLElement>(
    `[data-anchor="${CSS.escape(anchor)}"]`,
  )
  const container = target && getScrollParent(target)
  if (!target || !container) return target
  const offset =
    target.getBoundingClientRect().top - container.getBoundingClientRect().top
  container.scrollTo({
    top: container.scrollTop + offset - ANCHOR_GAP_PX,
    behavior: scrollBehavior(),
  })
  return target
}
