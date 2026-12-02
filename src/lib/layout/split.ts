export type SplitPane = 'chat' | 'canvas'

// share: the chat's fraction of the row, 0 to 1
export type SplitState = { share: number; collapsed: SplitPane | null }

// Px sizes, measured in the browser from the row and the theme tokens
export type SplitBounds = { row: number; chatMin: number; canvasMin: number }

export const DEFAULT_SPLIT: SplitState = { share: 0.4, collapsed: null }
// Out-of-range shares the CSS clamp turns into either pane's minimum
const CHAT_AT_MIN = 0
const CANVAS_AT_MIN = 1
export const SHARE_PROPERTY = '--chat-share'
export const KEY_STEP = 0.02
export const SHIFT_STEP_FACTOR = 5
// A pane collapses once the pointer is half its minimum past that minimum
export const COLLAPSE_SLACK = 0.5

const SHARE_EPSILON = 1e-6

const minShare = ({ row, chatMin }: SplitBounds) => chatMin / row
const maxShare = ({ row, canvasMin }: SplitBounds) => 1 - canvasMin / row

// Same as the CSS clamp(): the minimum wins when the bounds cross
export const clampShare = (share: number, bounds: SplitBounds) =>
  Math.max(minShare(bounds), Math.min(share, maxShare(bounds)))

export const shareToCss = (share: number) => `${share * 100}%`

export const renderedShare = (state: SplitState, bounds: SplitBounds) => {
  if (state.collapsed === 'chat') return 0
  if (state.collapsed === 'canvas') return 1
  return clampShare(state.share, bounds)
}

// x: the pointer's distance in px from the row's left edge
export const fromPointer = (x: number, bounds: SplitBounds): SplitState => {
  if (x < bounds.chatMin * COLLAPSE_SLACK)
    return { share: CHAT_AT_MIN, collapsed: 'chat' }
  if (bounds.row - x < bounds.canvasMin * COLLAPSE_SLACK)
    return { share: CANVAS_AT_MIN, collapsed: 'canvas' }
  if (x <= bounds.chatMin) return { share: CHAT_AT_MIN, collapsed: null }
  if (bounds.row - x <= bounds.canvasMin)
    return { share: CANVAS_AT_MIN, collapsed: null }
  return { share: x / bounds.row, collapsed: null }
}

const step = (state: SplitState, bounds: SplitBounds, delta: number) => {
  const toChat = delta < 0
  const shrinking: SplitPane = toChat ? 'chat' : 'canvas'
  const growing: SplitPane = toChat ? 'canvas' : 'chat'
  if (state.collapsed === shrinking) return state
  // The opposite arrow reopens a collapsed pane at its minimum
  if (state.collapsed === growing)
    return { share: toChat ? CANVAS_AT_MIN : CHAT_AT_MIN, collapsed: null }
  const current = clampShare(state.share, bounds)
  const limit = toChat ? minShare(bounds) : maxShare(bounds)
  const atLimit = toChat ? CHAT_AT_MIN : CANVAS_AT_MIN
  if (Math.abs(current - limit) < SHARE_EPSILON)
    return { share: atLimit, collapsed: shrinking }
  const next = current + delta
  const passes = toChat ? next <= limit : next >= limit
  return { share: passes ? atLimit : next, collapsed: null }
}

// null: the key is not a splitter key and should not be swallowed
export const fromKey = (
  key: string,
  shiftKey: boolean,
  bounds: SplitBounds,
  state: SplitState,
): SplitState | null => {
  const delta = KEY_STEP * (shiftKey ? SHIFT_STEP_FACTOR : 1)
  switch (key) {
    case 'ArrowLeft':
      return step(state, bounds, -delta)
    case 'ArrowRight':
      return step(state, bounds, delta)
    case 'Home':
      return { share: CHAT_AT_MIN, collapsed: null }
    case 'End':
      return { share: CANVAS_AT_MIN, collapsed: null }
    case 'Enter':
      return DEFAULT_SPLIT
    default:
      return null
  }
}

// lastOpen: the share the split had before that pane collapsed
export const reopen = (
  state: SplitState,
  pane: SplitPane,
  lastOpen: number,
): SplitState =>
  state.collapsed === pane ? { share: lastOpen, collapsed: null } : state
