export const ICON_STROKE_WIDTH = 1.75

export type ChatViewMode = 'hide' | 'show'

// Matches ChatViewButton's data-chat-view, for handing focus to it
export const chatViewSelector = (mode: ChatViewMode) =>
  `[data-chat-view="${mode}"]`

export const revealInStrip = (item: Element, strip: Element) => {
  const box = item.getBoundingClientRect()
  const view = strip.getBoundingClientRect()
  if (box.left < view.left) strip.scrollBy({ left: box.left - view.left })
  else if (box.right > view.right)
    strip.scrollBy({ left: box.right - view.right })
}
