import { describe, expect, test } from 'vitest'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import {
  GENERATING_TAB,
  INITIAL_CANVAS,
  activateTab,
  cancelGenerating,
  closeSheet,
  closeTab,
  finishGenerating,
  openSheet,
  openTab,
  startGenerating,
  type CanvasState,
} from '@/lib/chat/tabs'
import { ARTIFACT_IDS } from '@/lib/content/schemas'

const state = (overrides: Partial<CanvasState> = {}): CanvasState => ({
  tabs: [],
  active: null,
  generating: null,
  seen: [],
  sheet: null,
  ...overrides,
})

const SUMMARY_OPEN = state({
  tabs: ['summary'],
  active: 'summary',
  seen: ['summary'],
})

describe('ARTIFACT_FILES', () => {
  test('gives every artifact a unique file name', () => {
    const files = ARTIFACT_IDS.map((id) => ARTIFACT_FILES[id])
    expect(new Set(files).size).toBe(ARTIFACT_IDS.length)
    expect(ARTIFACT_FILES.contact).toBe('contact.tsx')
  })
})

describe('INITIAL_CANVAS', () => {
  test('starts with no tab open, active or seen', () => {
    expect(INITIAL_CANVAS).toEqual(state())
  })
})

describe('openTab', () => {
  test('appends a new tab, activates it and marks it seen', () => {
    const next = openTab(SUMMARY_OPEN, 'projects')
    expect(next.tabs).toEqual(['summary', 'projects'])
    expect(next.active).toBe('projects')
    expect(next.seen).toEqual(['summary', 'projects'])
  })

  test('activates an open tab without duplicating it', () => {
    const start = state({
      tabs: ['summary', 'projects'],
      active: 'projects',
      seen: ['summary', 'projects'],
    })
    const next = openTab(start, 'summary')
    expect(next.tabs).toEqual(['summary', 'projects'])
    expect(next.active).toBe('summary')
    expect(next.seen).toEqual(['summary', 'projects'])
  })

  test('keeps seen in first-seen order after a reopen', () => {
    const start = state({ seen: ['projects', 'summary'] })
    expect(openTab(start, 'summary').seen).toEqual(['projects', 'summary'])
  })

  test('does not mutate the previous state', () => {
    const start = state({ tabs: ['summary'], seen: ['summary'] })
    openTab(start, 'contact')
    expect(start.tabs).toEqual(['summary'])
    expect(start.seen).toEqual(['summary'])
  })
})

describe('activateTab', () => {
  test('activates an open artifact tab', () => {
    const start = state({ tabs: ['summary', 'projects'], active: 'projects' })
    expect(activateTab(start, 'summary').active).toBe('summary')
  })

  test('ignores a tab that is not open', () => {
    const start = state({ tabs: ['summary'], active: 'summary' })
    expect(activateTab(start, 'contact')).toBe(start)
  })

  test('activates the generating tab only while generating', () => {
    const idle = state({ tabs: ['summary'], active: 'summary' })
    expect(activateTab(idle, GENERATING_TAB)).toBe(idle)
    const running = { ...idle, generating: 'projects' as const }
    expect(activateTab(running, GENERATING_TAB).active).toBe(GENERATING_TAB)
  })
})

describe('closeTab', () => {
  test('activates the last tab when the active one closes', () => {
    const start = state({
      tabs: ['summary', 'projects', 'contact'],
      active: 'summary',
    })
    const next = closeTab(start, 'summary')
    expect(next.tabs).toEqual(['projects', 'contact'])
    expect(next.active).toBe('contact')
  })

  test('keeps the active tab when an inactive one closes', () => {
    const start = state({ tabs: ['summary', 'projects'], active: 'summary' })
    const next = closeTab(start, 'projects')
    expect(next.tabs).toEqual(['summary'])
    expect(next.active).toBe('summary')
  })

  test('leaves no active tab when the last one closes', () => {
    const start = state({
      tabs: ['summary'],
      active: 'summary',
      seen: ['summary'],
    })
    const next = closeTab(start, 'summary')
    expect(next.tabs).toEqual([])
    expect(next.active).toBeNull()
    expect(next.seen).toEqual(['summary'])
  })

  test('activates the generating tab when it is last', () => {
    const start = state({
      tabs: ['summary', 'contact'],
      active: 'contact',
      generating: 'projects',
    })
    expect(closeTab(start, 'contact').active).toBe(GENERATING_TAB)
  })

  test('keeps the generating tab selected when another tab closes', () => {
    const start = state({
      tabs: ['summary', 'contact'],
      active: GENERATING_TAB,
      generating: 'projects',
    })
    const next = closeTab(start, 'summary')
    expect(next.tabs).toEqual(['contact'])
    expect(next.active).toBe(GENERATING_TAB)
  })

  test('ignores a tab that is not open', () => {
    const start = state({ tabs: ['summary'], active: 'summary' })
    expect(closeTab(start, 'contact')).toBe(start)
  })
})

describe('startGenerating', () => {
  test('sets the generating artifact and selects the generating tab', () => {
    const next = startGenerating(SUMMARY_OPEN, 'projects')
    expect(next.generating).toBe('projects')
    expect(next.active).toBe(GENERATING_TAB)
    expect(next.tabs).toEqual(['summary'])
  })

  test('leaves an already open target tab in place', () => {
    const start = state({ tabs: ['projects', 'summary'], active: 'summary' })
    const next = startGenerating(start, 'projects')
    expect(next.tabs).toEqual(['projects', 'summary'])
    expect(next.active).toBe(GENERATING_TAB)
  })

  test('replaces a generation that is still running', () => {
    const running = startGenerating(SUMMARY_OPEN, 'projects')
    expect(startGenerating(running, 'contact').generating).toBe('contact')
  })
})

describe('cancelGenerating', () => {
  test('drops the generating tab and activates the last tab', () => {
    const next = cancelGenerating(startGenerating(SUMMARY_OPEN, 'projects'))
    expect(next.generating).toBeNull()
    expect(next.tabs).toEqual(['summary'])
    expect(next.active).toBe('summary')
    expect(next.seen).toEqual(['summary'])
  })

  test('leaves an empty canvas when nothing else was open', () => {
    const next = cancelGenerating(startGenerating(INITIAL_CANVAS, 'projects'))
    expect(next.active).toBeNull()
    expect(next.tabs).toEqual([])
  })

  test('keeps the tab the user switched to meanwhile', () => {
    const running = startGenerating(SUMMARY_OPEN, 'projects')
    const next = cancelGenerating(activateTab(running, 'summary'))
    expect(next.active).toBe('summary')
  })

  test('returns the same state when nothing generates', () => {
    expect(cancelGenerating(SUMMARY_OPEN)).toBe(SUMMARY_OPEN)
  })
})

describe('finishGenerating', () => {
  test('opens the artifact at the end when the generating tab is active', () => {
    const next = finishGenerating(startGenerating(SUMMARY_OPEN, 'projects'))
    expect(next.generating).toBeNull()
    expect(next.tabs).toEqual(['summary', 'projects'])
    expect(next.active).toBe('projects')
    expect(next.seen).toEqual(['summary', 'projects'])
  })

  test('keeps the tab the user switched to meanwhile', () => {
    const running = startGenerating(SUMMARY_OPEN, 'projects')
    const next = finishGenerating(activateTab(running, 'summary'))
    expect(next.tabs).toEqual(['summary', 'projects'])
    expect(next.active).toBe('summary')
  })

  test('keeps an already open artifact in its place', () => {
    const start = state({
      tabs: ['projects', 'summary'],
      active: 'summary',
      seen: ['projects', 'summary'],
    })
    const next = finishGenerating(startGenerating(start, 'projects'))
    expect(next.tabs).toEqual(['projects', 'summary'])
    expect(next.active).toBe('projects')
    expect(next.seen).toEqual(['projects', 'summary'])
  })

  test('does nothing when nothing is generating', () => {
    expect(finishGenerating(INITIAL_CANVAS)).toBe(INITIAL_CANVAS)
  })
})

describe('openSheet', () => {
  test('opens a new artifact as the active tab and shows it in the sheet', () => {
    const next = openSheet(SUMMARY_OPEN, 'projects')
    expect(next.sheet).toBe('projects')
    expect(next.tabs).toEqual(['summary', 'projects'])
    expect(next.active).toBe('projects')
    expect(next.seen).toEqual(['summary', 'projects'])
  })

  test('shows an open artifact without duplicating its tab', () => {
    const start = state({
      tabs: ['summary', 'projects'],
      active: 'projects',
      seen: ['summary', 'projects'],
    })
    const next = openSheet(start, 'summary')
    expect(next.tabs).toEqual(['summary', 'projects'])
    expect(next.active).toBe('summary')
    expect(next.sheet).toBe('summary')
  })

  test('switches the sheet to another open artifact', () => {
    const open = openSheet(openSheet(SUMMARY_OPEN, 'projects'), 'summary')
    expect(open.sheet).toBe('summary')
    expect(open.active).toBe('summary')
    expect(open.tabs).toEqual(['summary', 'projects'])
  })
})

describe('closeSheet', () => {
  test('closes the sheet and keeps tabs, active tab and seen', () => {
    const open = openSheet(SUMMARY_OPEN, 'projects')
    const next = closeSheet(open)
    expect(next.sheet).toBeNull()
    expect(next.tabs).toEqual(open.tabs)
    expect(next.active).toBe('projects')
    expect(next.seen).toEqual(open.seen)
  })

  test('does nothing when the sheet is already closed', () => {
    expect(closeSheet(INITIAL_CANVAS)).toBe(INITIAL_CANVAS)
  })
})

describe('tab rules and the sheet', () => {
  test('leave the sheet as it is', () => {
    const open = openSheet(SUMMARY_OPEN, 'projects')
    expect(openTab(open, 'contact').sheet).toBe('projects')
    expect(activateTab(open, 'summary').sheet).toBe('projects')
    expect(closeTab(open, 'summary').sheet).toBe('projects')
    expect(finishGenerating(startGenerating(open, 'contact')).sheet).toBe(
      'projects',
    )
  })
})
