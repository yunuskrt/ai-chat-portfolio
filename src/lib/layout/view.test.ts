import { describe, expect, it } from 'vitest'
import {
  DEFAULT_VIEW,
  collapsedOf,
  isPaneOn,
  toggleView,
  viewMotion,
  viewOf,
  viewShortcut,
  WORKSPACE_VIEWS,
} from '@/lib/layout/view'

const keys = (overrides: Partial<Parameters<typeof viewShortcut>[0]>) => ({
  code: 'Backslash',
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...overrides,
})

describe('DEFAULT_VIEW', () => {
  it('starts every visit with the chat alone', () => {
    expect(DEFAULT_VIEW).toBe('chat')
  })
})

describe('viewOf and collapsedOf', () => {
  it('maps each collapsed pane to its view', () => {
    expect(viewOf({ share: 0.4, collapsed: null })).toBe('both')
    expect(viewOf({ share: 1, collapsed: 'canvas' })).toBe('chat')
    expect(viewOf({ share: 0, collapsed: 'chat' })).toBe('artifact')
  })

  it('round-trips every view', () => {
    for (const view of WORKSPACE_VIEWS)
      expect(viewOf({ share: 0.4, collapsed: collapsedOf(view) })).toBe(view)
  })
})

describe('isPaneOn', () => {
  it('has both panes on in the split', () => {
    expect(isPaneOn('both', 'chat')).toBe(true)
    expect(isPaneOn('both', 'canvas')).toBe(true)
  })

  it('has only the shown pane on in a single view', () => {
    expect(isPaneOn('chat', 'chat')).toBe(true)
    expect(isPaneOn('chat', 'canvas')).toBe(false)
    expect(isPaneOn('artifact', 'canvas')).toBe(true)
    expect(isPaneOn('artifact', 'chat')).toBe(false)
  })
})

describe('toggleView', () => {
  it('turns a pane off from the split', () => {
    expect(toggleView('both', 'chat')).toBe('artifact')
    expect(toggleView('both', 'canvas')).toBe('chat')
  })

  it('turns a hidden pane back on', () => {
    expect(toggleView('chat', 'canvas')).toBe('both')
    expect(toggleView('artifact', 'chat')).toBe('both')
  })

  it('swaps chat only to artifact only when the chat hides', () => {
    expect(toggleView('chat', 'chat')).toBe('artifact')
  })

  it('keeps the canvas on when it is the last pane', () => {
    expect(toggleView('artifact', 'canvas')).toBe('artifact')
  })
})

describe('viewMotion', () => {
  it('names the pane that hides or shows', () => {
    expect(viewMotion('both', 'chat')).toBe('hide-canvas')
    expect(viewMotion('both', 'artifact')).toBe('hide-chat')
    expect(viewMotion('chat', 'both')).toBe('show-canvas')
    expect(viewMotion('artifact', 'both')).toBe('show-chat')
  })

  it('has no motion for no change or a jump between single views', () => {
    expect(viewMotion('both', 'both')).toBeNull()
    expect(viewMotion('chat', 'artifact')).toBeNull()
    expect(viewMotion('artifact', 'chat')).toBeNull()
  })
})

describe('viewShortcut', () => {
  it('maps ⌘\\ and ⌘⇧\\ on Apple platforms', () => {
    expect(viewShortcut(keys({ metaKey: true }), true)).toBe('chat')
    expect(viewShortcut(keys({ metaKey: true, shiftKey: true }), true)).toBe(
      'canvas',
    )
  })

  it('maps Ctrl+\\ and Ctrl+Shift+\\ elsewhere', () => {
    expect(viewShortcut(keys({ ctrlKey: true }), false)).toBe('chat')
    expect(viewShortcut(keys({ ctrlKey: true, shiftKey: true }), false)).toBe(
      'canvas',
    )
  })

  it('ignores the other platform modifier, Alt, no modifier or other keys', () => {
    expect(viewShortcut(keys({ ctrlKey: true }), true)).toBeNull()
    expect(viewShortcut(keys({ metaKey: true }), false)).toBeNull()
    expect(viewShortcut(keys({ ctrlKey: true, altKey: true }), false)).toBe(
      null,
    )
    expect(viewShortcut(keys({}), false)).toBeNull()
    expect(viewShortcut(keys({ metaKey: true, ctrlKey: true }), true)).toBe(
      null,
    )
    expect(viewShortcut(keys({ metaKey: true, ctrlKey: true }), false)).toBe(
      null,
    )
    expect(viewShortcut(keys({ code: 'Slash', ctrlKey: true }), false)).toBe(
      null,
    )
  })
})
