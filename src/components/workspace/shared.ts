import type { SplitPane } from '@/lib/layout/split'

export const ICON_STROKE_WIDTH = 1.75

// Matches ViewToggle's data-view-toggle, for handing focus to a button
export const viewToggleSelector = (pane: SplitPane) =>
  `[data-view-toggle="${pane}"]`

export const revealInStrip = (item: Element, strip: Element) => {
  const box = item.getBoundingClientRect()
  const view = strip.getBoundingClientRect()
  if (box.left < view.left) strip.scrollBy({ left: box.left - view.left })
  else if (box.right > view.right)
    strip.scrollBy({ left: box.right - view.right })
}
