import { describe, expect, test } from 'vitest'
import {
  INITIAL_WORKSPACE,
  workspaceReducer,
  type AskSource,
  type AssistantMessage,
  type WorkspaceAction,
  type WorkspaceState,
} from '@/lib/chat/reducer'
import { GENERATING_TAB, INITIAL_CANVAS } from '@/lib/chat/tabs'

const PROJECTS: AskSource = {
  kind: 'intent',
  intentId: 'projects',
  artifact: 'projects',
}
const FALLBACK: AskSource = { kind: 'fallback' }
const HELP: AskSource = { kind: 'help' }

const run = (state: WorkspaceState, ...actions: WorkspaceAction[]) =>
  actions.reduce(workspaceReducer, state)

const askAction = (
  source: AskSource = PROJECTS,
  text = 'Show me your projects',
): WorkspaceAction => ({ type: 'ask', text, source })

const lastAnswer = (state: WorkspaceState) =>
  state.messages.at(-1) as AssistantMessage

const deepFreeze = <T>(value: T): T => {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze)
    Object.freeze(value)
  }
  return value
}

describe('INITIAL_WORKSPACE', () => {
  test('starts with a finished intro, Summary open and not busy', () => {
    expect(INITIAL_WORKSPACE.messages).toEqual([
      {
        kind: 'assistant',
        id: 'm0',
        source: { kind: 'intro' },
        phase: 'done',
        stepsDone: 0,
        visibleWords: 0,
      },
    ])
    expect(INITIAL_WORKSPACE.canvas).toBe(INITIAL_CANVAS)
    expect(INITIAL_WORKSPACE.isBusy).toBe(false)
  })
})

describe('ask', () => {
  test('an intent adds both messages, sets busy and starts generating', () => {
    const next = run(INITIAL_WORKSPACE, askAction(PROJECTS, '  projects?  '))
    expect(next.messages.slice(1)).toEqual([
      { kind: 'user', id: 'm1', text: 'projects?' },
      {
        kind: 'assistant',
        id: 'm2',
        source: PROJECTS,
        phase: 'steps',
        stepsDone: 0,
        visibleWords: 0,
      },
    ])
    expect(next.isBusy).toBe(true)
    expect(next.canvas.generating).toBe('projects')
    expect(next.canvas.active).toBe(GENERATING_TAB)
  })

  test('the fallback starts streaming and leaves the canvas alone', () => {
    const next = run(INITIAL_WORKSPACE, askAction(FALLBACK, 'weather?'))
    expect(lastAnswer(next).phase).toBe('streaming')
    expect(lastAnswer(next).source).toEqual(FALLBACK)
    expect(next.canvas).toBe(INITIAL_WORKSPACE.canvas)
    expect(next.isBusy).toBe(true)
  })

  test('help starts with steps and leaves the canvas alone', () => {
    const next = run(INITIAL_WORKSPACE, askAction(HELP, '/help'))
    expect(lastAnswer(next).phase).toBe('steps')
    expect(lastAnswer(next).source).toEqual(HELP)
    expect(next.canvas).toBe(INITIAL_WORKSPACE.canvas)
    expect(next.isBusy).toBe(true)
  })

  test('does nothing while busy', () => {
    const busy = run(INITIAL_WORKSPACE, askAction())
    expect(run(busy, askAction(FALLBACK, 'again'))).toBe(busy)
  })

  test('does nothing for blank text', () => {
    expect(run(INITIAL_WORKSPACE, askAction(PROJECTS, '   '))).toBe(
      INITIAL_WORKSPACE,
    )
  })

  test('keeps ids unique across answers', () => {
    const next = run(
      INITIAL_WORKSPACE,
      askAction(),
      { type: 'answerDone' },
      askAction(FALLBACK, 'hi'),
      { type: 'answerDone' },
    )
    const ids = next.messages.map((m) => m.id)
    expect(ids).toEqual(['m0', 'm1', 'm2', 'm3', 'm4'])
  })
})

describe('answer progress', () => {
  test('runs an intent from steps to done and opens its artifact', () => {
    const steps = run(
      INITIAL_WORKSPACE,
      askAction(),
      { type: 'stepDone' },
      { type: 'stepDone' },
      { type: 'stepDone' },
    )
    expect(lastAnswer(steps)).toMatchObject({ phase: 'steps', stepsDone: 3 })

    const streaming = run(
      steps,
      { type: 'streamStart' },
      { type: 'wordsShown', count: 5 },
    )
    expect(lastAnswer(streaming)).toMatchObject({
      phase: 'streaming',
      visibleWords: 5,
    })
    expect(streaming.isBusy).toBe(true)

    const done = run(streaming, { type: 'answerDone' })
    expect(lastAnswer(done).phase).toBe('done')
    expect(done.isBusy).toBe(false)
    expect(done.canvas.generating).toBeNull()
    expect(done.canvas.tabs).toEqual(['projects'])
    expect(done.canvas.active).toBe('projects')
    expect(done.canvas.seen).toEqual(['projects'])
  })

  test('keeps a tab the user picked while generating', () => {
    const done = run(
      INITIAL_WORKSPACE,
      { type: 'openTab', id: 'summary' },
      askAction(),
      { type: 'activateTab', tab: 'summary' },
      { type: 'answerDone' },
    )
    expect(done.canvas.active).toBe('summary')
    expect(done.canvas.tabs).toEqual(['summary', 'projects'])
  })

  test('an artifact already open keeps its place without a duplicate', () => {
    const start = run(
      INITIAL_WORKSPACE,
      { type: 'openTab', id: 'summary' },
      { type: 'openTab', id: 'contact' },
    )
    const done = run(
      start,
      askAction({ kind: 'intent', intentId: 'summary', artifact: 'summary' }),
      { type: 'answerDone' },
    )
    expect(done.canvas.tabs).toEqual(['summary', 'contact'])
    expect(done.canvas.active).toBe('summary')
    expect(done.canvas.seen).toEqual(['summary', 'contact'])
  })

  test('finishing the fallback clears busy and leaves the canvas alone', () => {
    const done = run(INITIAL_WORKSPACE, askAction(FALLBACK, 'hi'), {
      type: 'answerDone',
    })
    expect(lastAnswer(done).phase).toBe('done')
    expect(done.isBusy).toBe(false)
    expect(done.canvas).toBe(INITIAL_WORKSPACE.canvas)
  })

  test('runs help from steps to done without touching the canvas', () => {
    const done = run(
      INITIAL_WORKSPACE,
      askAction(HELP, '/help'),
      { type: 'stepDone' },
      { type: 'streamStart' },
      { type: 'wordsShown', count: 3 },
      { type: 'answerDone' },
    )
    expect(lastAnswer(done)).toMatchObject({
      phase: 'done',
      stepsDone: 1,
      visibleWords: 3,
    })
    expect(done.isBusy).toBe(false)
    expect(done.canvas).toBe(INITIAL_WORKSPACE.canvas)
  })

  test('ignores progress when no answer is running', () => {
    const progress: WorkspaceAction[] = [
      { type: 'stepDone' },
      { type: 'streamStart' },
      { type: 'wordsShown', count: 3 },
      { type: 'answerDone' },
    ]
    progress.forEach((action) =>
      expect(workspaceReducer(INITIAL_WORKSPACE, action)).toBe(
        INITIAL_WORKSPACE,
      ),
    )
  })

  test('ignores steps once streaming and words before streaming', () => {
    const steps = run(INITIAL_WORKSPACE, askAction())
    expect(run(steps, { type: 'wordsShown', count: 2 })).toBe(steps)
    const streaming = run(steps, { type: 'streamStart' })
    expect(run(streaming, { type: 'stepDone' })).toBe(streaming)
    expect(run(streaming, { type: 'streamStart' })).toBe(streaming)
  })

  test('never lowers the visible word count', () => {
    const streaming = run(INITIAL_WORKSPACE, askAction(FALLBACK, 'hi'), {
      type: 'wordsShown',
      count: 8,
    })
    const next = run(streaming, { type: 'wordsShown', count: 4 })
    expect(next).toBe(streaming)
    expect(lastAnswer(next).visibleWords).toBe(8)
  })
})

describe('canvas actions', () => {
  test('open, close and the sheet go through the tab rules', () => {
    const opened = run(
      INITIAL_WORKSPACE,
      { type: 'openTab', id: 'summary' },
      { type: 'openTab', id: 'contact' },
    )
    expect(opened.canvas.tabs).toEqual(['summary', 'contact'])
    expect(opened.canvas.active).toBe('contact')

    const closed = run(opened, { type: 'closeTab', id: 'contact' })
    expect(closed.canvas.active).toBe('summary')

    const sheet = run(closed, { type: 'openSheet', id: 'experience' })
    expect(sheet.canvas.sheet).toBe('experience')
    expect(sheet.canvas.active).toBe('experience')
    expect(run(sheet, { type: 'closeSheet' }).canvas.sheet).toBeNull()
  })

  test('work while an answer is running', () => {
    const busy = run(INITIAL_WORKSPACE, askAction())
    const next = run(
      busy,
      { type: 'openTab', id: 'contact' },
      { type: 'activateTab', tab: GENERATING_TAB },
    )
    expect(next.isBusy).toBe(true)
    expect(next.canvas.tabs).toEqual(['contact'])
    expect(next.canvas.active).toBe(GENERATING_TAB)
  })

  test('return the same state when the tab rules change nothing', () => {
    expect(run(INITIAL_WORKSPACE, { type: 'closeTab', id: 'contact' })).toBe(
      INITIAL_WORKSPACE,
    )
    expect(run(INITIAL_WORKSPACE, { type: 'closeSheet' })).toBe(
      INITIAL_WORKSPACE,
    )
  })
})

test('never mutates its input', () => {
  const start = deepFreeze(structuredClone(INITIAL_WORKSPACE))
  expect(() =>
    run(
      start,
      askAction(),
      { type: 'stepDone' },
      { type: 'streamStart' },
      { type: 'wordsShown', count: 2 },
      { type: 'openTab', id: 'contact' },
      { type: 'openSheet', id: 'summary' },
      { type: 'answerDone' },
    ),
  ).not.toThrow()
  expect(start).toEqual(INITIAL_WORKSPACE)
})
