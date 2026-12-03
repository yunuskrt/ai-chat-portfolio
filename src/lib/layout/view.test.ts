import vm from 'node:vm'
import { describe, expect, it } from 'vitest'
import {
  VIEW_ATTRIBUTE,
  VIEW_SCRIPT,
  VIEW_STORAGE_KEY,
  collapsedOf,
  isLastOn,
  isPaneOn,
  parseView,
  toggleView,
  viewMotion,
  viewOf,
  viewShortcut,
  WORKSPACE_VIEWS,
} from '@/lib/layout/view'

const runScript = (stored: string | null, storageThrows = false) => {
  const attributes = new Map<string, string>()
  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) =>
        attributes.set(name, value),
    },
  }
  const localStorage = {
    getItem: (key: string) => {
      if (storageThrows) throw new Error('storage denied')
      return key === VIEW_STORAGE_KEY ? stored : null
    },
  }
  vm.runInNewContext(VIEW_SCRIPT, { document, localStorage })
  return attributes.get(VIEW_ATTRIBUTE)
}

const keys = (overrides: Partial<Parameters<typeof viewShortcut>[0]>) => ({
  code: 'Backslash',
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...overrides,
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

describe('isPaneOn and isLastOn', () => {
  it('has both panes on and neither last in the split', () => {
    expect(isPaneOn('both', 'chat')).toBe(true)
    expect(isPaneOn('both', 'canvas')).toBe(true)
    expect(isLastOn('both', 'chat')).toBe(false)
    expect(isLastOn('both', 'canvas')).toBe(false)
  })

  it('marks the only pane on as last', () => {
    expect(isLastOn('chat', 'chat')).toBe(true)
    expect(isLastOn('chat', 'canvas')).toBe(false)
    expect(isLastOn('artifact', 'canvas')).toBe(true)
    expect(isLastOn('artifact', 'chat')).toBe(false)
    expect(isPaneOn('chat', 'canvas')).toBe(false)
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

  it('keeps the last pane on', () => {
    expect(toggleView('chat', 'chat')).toBe('chat')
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

describe('parseView', () => {
  it('keeps each known view', () => {
    for (const view of WORKSPACE_VIEWS) expect(parseView(view)).toBe(view)
  })

  it('falls back to both for missing or unknown values', () => {
    expect(parseView(null)).toBe('both')
    expect(parseView(undefined)).toBe('both')
    expect(parseView('')).toBe('both')
    expect(parseView('Chat')).toBe('both')
    expect(parseView('canvas')).toBe('both')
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

describe('VIEW_SCRIPT', () => {
  it('applies a stored single view', () => {
    expect(runScript('chat')).toBe('chat')
    expect(runScript('artifact')).toBe('artifact')
  })

  it('leaves the attribute unset for both, missing or unknown values', () => {
    expect(runScript('both')).toBeUndefined()
    expect(runScript(null)).toBeUndefined()
    expect(runScript('canvas')).toBeUndefined()
    expect(runScript('"><script>')).toBeUndefined()
  })

  it('survives storage that throws', () => {
    expect(() => runScript('chat', true)).not.toThrow()
    expect(runScript('chat', true)).toBeUndefined()
  })
})
