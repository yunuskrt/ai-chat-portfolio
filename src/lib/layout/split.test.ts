import { describe, expect, test } from 'vitest'
import {
  DEFAULT_SPLIT,
  KEY_STEP,
  SHIFT_STEP_FACTOR,
  clampShare,
  fromKey,
  fromPointer,
  renderedShare,
  reopen,
  shareToCss,
  type SplitBounds,
  type SplitState,
} from '@/lib/layout/split'

// Chat 340-580px; chat collapses below 170px, canvas above 790px
const BOUNDS: SplitBounds = { row: 1000, chatMin: 340, canvasMin: 420 }
const MIN = 0.34
const MAX = 0.58

const open = (share: number): SplitState => ({ share, collapsed: null })
const CHAT_HIDDEN: SplitState = { share: 0, collapsed: 'chat' }
const CANVAS_HIDDEN: SplitState = { share: 1, collapsed: 'canvas' }

const drawn = (state: SplitState | null) =>
  state && renderedShare(state, BOUNDS)

describe('clampShare', () => {
  test('keeps a share between the minimums', () => {
    expect(clampShare(0.45, BOUNDS)).toBe(0.45)
  })

  test('clamps to the chat and canvas minimums', () => {
    expect(clampShare(0, BOUNDS)).toBeCloseTo(MIN)
    expect(clampShare(1, BOUNDS)).toBeCloseTo(MAX)
  })

  test('lets the chat minimum win when the row is too narrow', () => {
    const narrow = { ...BOUNDS, row: 700 }
    expect(clampShare(0.5, narrow)).toBeCloseTo(340 / 700)
  })
})

describe('renderedShare', () => {
  test('is the clamped share while both panes are open', () => {
    expect(renderedShare(DEFAULT_SPLIT, BOUNDS)).toBe(0.4)
    expect(renderedShare(open(0.9), BOUNDS)).toBeCloseTo(MAX)
  })

  test('is 0 or 1 when a pane is collapsed', () => {
    expect(renderedShare(CHAT_HIDDEN, BOUNDS)).toBe(0)
    expect(renderedShare(CANVAS_HIDDEN, BOUNDS)).toBe(1)
  })
})

describe('shareToCss', () => {
  test('writes the share as a percentage', () => {
    expect(shareToCss(0.4)).toBe('40%')
    expect(shareToCss(0)).toBe('0%')
  })
})

describe('fromPointer', () => {
  test('follows the pointer between the minimums', () => {
    expect(fromPointer(500, BOUNDS)).toEqual(open(0.5))
  })

  test('holds the chat at its minimum inside the slack', () => {
    const state = fromPointer(200, BOUNDS)
    expect(state.collapsed).toBeNull()
    expect(drawn(state)).toBeCloseTo(MIN)
    expect(drawn(fromPointer(340, BOUNDS))).toBeCloseTo(MIN)
  })

  test('collapses the chat past the slack', () => {
    expect(fromPointer(169, BOUNDS)).toEqual(CHAT_HIDDEN)
    expect(fromPointer(170, BOUNDS).collapsed).toBeNull()
  })

  test('holds the canvas at its minimum inside the slack', () => {
    const state = fromPointer(780, BOUNDS)
    expect(state.collapsed).toBeNull()
    expect(drawn(state)).toBeCloseTo(MAX)
  })

  test('collapses the canvas past the slack', () => {
    expect(fromPointer(791, BOUNDS)).toEqual(CANVAS_HIDDEN)
    expect(fromPointer(790, BOUNDS).collapsed).toBeNull()
  })

  test('reopens a pane at its minimum once back inside the slack', () => {
    expect(drawn(fromPointer(171, BOUNDS))).toBeCloseTo(MIN)
    expect(drawn(fromPointer(789, BOUNDS))).toBeCloseTo(MAX)
  })

  test('keeps a held minimum when the row width changes', () => {
    const held = fromPointer(200, BOUNDS)
    const wider = { ...BOUNDS, row: 1400 }
    expect(renderedShare(held, wider) * wider.row).toBeCloseTo(340)
  })
})

describe('fromKey', () => {
  test('steps the chat by KEY_STEP with the arrows', () => {
    expect(drawn(fromKey('ArrowRight', false, BOUNDS, DEFAULT_SPLIT))).toBe(
      0.4 + KEY_STEP,
    )
    expect(drawn(fromKey('ArrowLeft', false, BOUNDS, DEFAULT_SPLIT))).toBe(
      0.4 - KEY_STEP,
    )
  })

  test('takes a larger step with Shift', () => {
    const next = fromKey('ArrowRight', true, BOUNDS, DEFAULT_SPLIT)
    expect(drawn(next)).toBeCloseTo(0.4 + KEY_STEP * SHIFT_STEP_FACTOR)
  })

  test('stops a step at the minimum before collapsing', () => {
    const near = open(MIN + 0.01)
    const atMin = fromKey('ArrowLeft', false, BOUNDS, near)
    expect(atMin?.collapsed).toBeNull()
    expect(drawn(atMin)).toBeCloseTo(MIN)
    expect(fromKey('ArrowLeft', false, BOUNDS, atMin!)).toEqual(CHAT_HIDDEN)
  })

  test('collapses the canvas with ArrowRight at its minimum', () => {
    const atMax = fromKey('End', false, BOUNDS, DEFAULT_SPLIT)!
    expect(fromKey('ArrowRight', false, BOUNDS, atMax)).toEqual(CANVAS_HIDDEN)
  })

  test('reopens a collapsed pane at its minimum with the opposite arrow', () => {
    expect(
      drawn(fromKey('ArrowRight', false, BOUNDS, CHAT_HIDDEN)),
    ).toBeCloseTo(MIN)
    expect(
      drawn(fromKey('ArrowLeft', false, BOUNDS, CANVAS_HIDDEN)),
    ).toBeCloseTo(MAX)
  })

  test('leaves a collapsed pane alone with the same arrow', () => {
    expect(fromKey('ArrowLeft', false, BOUNDS, CHAT_HIDDEN)).toEqual(
      CHAT_HIDDEN,
    )
    expect(fromKey('ArrowRight', false, BOUNDS, CANVAS_HIDDEN)).toEqual(
      CANVAS_HIDDEN,
    )
  })

  test('moves to either minimum with Home and End, reopening a pane', () => {
    expect(drawn(fromKey('Home', false, BOUNDS, CANVAS_HIDDEN))).toBeCloseTo(
      MIN,
    )
    expect(drawn(fromKey('End', false, BOUNDS, CHAT_HIDDEN))).toBeCloseTo(MAX)
  })

  test('collapses at a Home minimum even after the row widens', () => {
    const home = fromKey('Home', false, BOUNDS, DEFAULT_SPLIT)!
    const wider = { ...BOUNDS, row: 1015 }
    expect(fromKey('ArrowLeft', false, wider, home)).toEqual(CHAT_HIDDEN)
  })

  test('resets to the default split with Enter', () => {
    expect(fromKey('Enter', false, BOUNDS, CHAT_HIDDEN)).toEqual(DEFAULT_SPLIT)
    expect(fromKey('Enter', false, BOUNDS, open(0.55))).toEqual(DEFAULT_SPLIT)
  })

  test('returns null for keys the divider does not handle', () => {
    expect(fromKey('Tab', false, BOUNDS, DEFAULT_SPLIT)).toBeNull()
    expect(fromKey('ArrowUp', false, BOUNDS, DEFAULT_SPLIT)).toBeNull()
    expect(fromKey(' ', false, BOUNDS, DEFAULT_SPLIT)).toBeNull()
  })
})

describe('reopen', () => {
  test('reopens the named pane at the last open share', () => {
    expect(reopen(CANVAS_HIDDEN, 'canvas', 0.52)).toEqual(open(0.52))
    expect(reopen(CHAT_HIDDEN, 'chat', 0.4)).toEqual(DEFAULT_SPLIT)
  })

  test('leaves the state alone when that pane is open', () => {
    const state = open(0.5)
    expect(reopen(state, 'canvas', 0.3)).toBe(state)
    expect(reopen(CHAT_HIDDEN, 'canvas', 0.3)).toBe(CHAT_HIDDEN)
  })
})
