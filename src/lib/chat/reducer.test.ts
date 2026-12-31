import { describe, expect, test } from 'vitest'
import {
  EMPTY_GENERATED,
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
  test('starts with a finished intro, no tab open and not busy', () => {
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

  test('an intent cut off mid-steps finishes with its artifact', () => {
    const done = run(
      INITIAL_WORKSPACE,
      askAction(),
      { type: 'stepDone' },
      { type: 'answerDone' },
    )
    expect(lastAnswer(done).phase).toBe('done')
    expect(done.isBusy).toBe(false)
    expect(done.canvas.generating).toBeNull()
    expect(done.canvas.active).toBe('projects')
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

describe('model answers', () => {
  const MODEL: AskSource = { kind: 'model' }
  const READ = { tool: 'read', arg: 'projects.json' }
  const asked = () =>
    run(INITIAL_WORKSPACE, askAction(MODEL, 'What did you build?'))

  test('ask starts an empty generated answer in the steps phase', () => {
    const next = asked()
    expect(lastAnswer(next)).toMatchObject({
      source: MODEL,
      phase: 'steps',
      stepsDone: 0,
      generated: EMPTY_GENERATED,
    })
    expect(next.isBusy).toBe(true)
    expect(next.canvas).toBe(INITIAL_WORKSPACE.canvas)
  })

  test('steps arrive, then finish with their measured times', () => {
    const next = run(
      asked(),
      { type: 'modelStep', step: READ },
      { type: 'modelStepDone', durationMs: 120, elapsedMs: 900 },
    )
    const answer = lastAnswer(next)
    expect(answer.generated?.steps).toEqual([READ])
    expect(answer.stepsDone).toBe(1)
    expect(answer.generated?.durations).toEqual([120])
    expect(answer.generated?.workMs).toBe(900)
    expect(answer.phase).toBe('steps')
  })

  test('a step done without a running step changes nothing', () => {
    const start = asked()
    expect(
      run(start, { type: 'modelStepDone', durationMs: 1, elapsedMs: 1 }),
    ).toBe(start)
  })

  test('the artifact event opens the generating tab with its citations', () => {
    const citations = [{ artifact: 'projects' as const, anchor: 'lineup' }]
    const next = run(asked(), {
      type: 'modelArtifact',
      artifact: 'projects',
      citations,
      focus: 'lineup',
    })
    expect(lastAnswer(next).generated).toMatchObject({
      artifact: 'projects',
      citations,
      focus: 'lineup',
    })
    expect(next.canvas.generating).toBe('projects')
    expect(next.canvas.active).toBe(GENERATING_TAB)
  })

  test('text appends and moves the phase to streaming', () => {
    const next = run(
      asked(),
      { type: 'modelText', delta: 'I built ' },
      { type: 'modelText', delta: '**two** apps.' },
    )
    expect(lastAnswer(next).phase).toBe('streaming')
    expect(lastAnswer(next).generated?.reply).toBe('I built **two** apps.')
  })

  test('steps after text keep the streaming phase', () => {
    const next = run(
      asked(),
      { type: 'modelText', delta: 'Let me look. ' },
      { type: 'modelStep', step: READ },
    )
    expect(lastAnswer(next).phase).toBe('streaming')
    expect(lastAnswer(next).generated?.steps).toEqual([READ])
    const done = run(next, {
      type: 'modelStepDone',
      durationMs: 80,
      elapsedMs: 300,
    })
    expect(lastAnswer(done).stepsDone).toBe(1)
    expect(lastAnswer(done).phase).toBe('streaming')
  })

  test('answerDone finishes the answer and opens its artifact', () => {
    const next = run(
      asked(),
      {
        type: 'modelArtifact',
        artifact: 'projects',
        citations: [],
        focus: null,
      },
      { type: 'modelText', delta: 'Here.' },
      { type: 'answerDone' },
    )
    expect(lastAnswer(next).phase).toBe('done')
    expect(next.isBusy).toBe(false)
    expect(next.canvas.tabs).toEqual(['projects'])
    expect(next.canvas.active).toBe('projects')
  })

  test('a short fact with no artifact leaves the open canvas alone', () => {
    const open = run(INITIAL_WORKSPACE, { type: 'openTab', id: 'projects' })
    const next = run(
      open,
      askAction(MODEL, 'What is your name?'),
      { type: 'modelStep', step: { tool: 'read', arg: 'profile.json' } },
      { type: 'modelStepDone', durationMs: 5, elapsedMs: 400 },
      { type: 'modelText', delta: 'I am Yunus.' },
      { type: 'answerDone' },
    )
    expect(lastAnswer(next)).toMatchObject({
      phase: 'done',
      generated: { artifact: null, citations: [], focus: null },
    })
    expect(next.isBusy).toBe(false)
    expect(next.canvas).toEqual(open.canvas)
  })

  test('model actions leave a prewritten answer alone', () => {
    const start = run(INITIAL_WORKSPACE, askAction())
    expect(run(start, { type: 'modelText', delta: 'x' })).toBe(start)
    expect(run(start, { type: 'modelStep', step: READ })).toBe(start)
    expect(run(start, { type: 'modelFailed', source: FALLBACK })).toBe(start)
  })

  test('a failure becomes the matcher intent, with the notice, still busy', () => {
    const next = run(
      asked(),
      { type: 'modelStep', step: READ },
      {
        type: 'modelArtifact',
        artifact: 'projects',
        citations: [],
        focus: 'lineup',
      },
      { type: 'modelText', delta: 'Half' },
      { type: 'modelFailed', source: PROJECTS },
    )
    expect(lastAnswer(next)).toEqual({
      kind: 'assistant',
      id: 'm2',
      source: PROJECTS,
      phase: 'steps',
      stepsDone: 0,
      visibleWords: 0,
      notice: true,
    })
    expect(next.isBusy).toBe(true)
    expect(next.canvas.generating).toBe('projects')
    expect(next.canvas.active).toBe(GENERATING_TAB)
  })

  test('a failure into the fallback closes the generating tab', () => {
    const next = run(
      asked(),
      {
        type: 'modelArtifact',
        artifact: 'contact',
        citations: [],
        focus: null,
      },
      { type: 'modelFailed', source: FALLBACK },
    )
    expect(lastAnswer(next)).toMatchObject({
      source: FALLBACK,
      phase: 'streaming',
      notice: true,
    })
    expect(next.canvas.generating).toBeNull()
    expect(next.canvas.active).toBeNull()
    const done = run(
      next,
      { type: 'wordsShown', count: 3 },
      { type: 'answerDone' },
    )
    expect(lastAnswer(done)).toMatchObject({ phase: 'done', notice: true })
    expect(done.isBusy).toBe(false)
  })

  test('a model answer cut off midway finishes as the matcher answer', () => {
    const done = run(
      asked(),
      {
        type: 'modelArtifact',
        artifact: 'contact',
        citations: [],
        focus: null,
      },
      { type: 'modelText', delta: 'Half' },
      { type: 'modelFailed', source: PROJECTS },
      { type: 'answerDone' },
    )
    expect(lastAnswer(done)).toMatchObject({
      source: PROJECTS,
      phase: 'done',
      notice: true,
    })
    expect(done.isBusy).toBe(false)
    expect(done.canvas.generating).toBeNull()
    expect(done.canvas.tabs).toEqual(['projects'])
  })

  test('a finished model answer ignores a late failure', () => {
    const done = run(
      asked(),
      { type: 'modelText', delta: 'Done.' },
      { type: 'answerDone' },
    )
    expect(run(done, { type: 'modelFailed', source: FALLBACK })).toBe(done)
  })
})
