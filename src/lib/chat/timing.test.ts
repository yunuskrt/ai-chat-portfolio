import { describe, expect, test } from 'vitest'
import {
  INITIAL_WORKSPACE,
  workspaceReducer,
  type AskSource,
} from '@/lib/chat/reducer'
import {
  FALLBACK_DELAY_MS,
  REPLY_MAX_MS,
  STEP_DWELL_MAX_MS,
  STEP_DWELL_MIN_MS,
  WORD_INTERVAL_MS,
  buildSchedule,
  countWords,
  finalActions,
  stepDurations,
  stepsTotalMs,
  type ScheduledAction,
  type ScheduleInput,
} from '@/lib/chat/timing'

const ofType = (schedule: ScheduledAction[], type: string) =>
  schedule.filter(({ action }) => action.type === type)

const wordCounts = (schedule: ScheduledAction[]) =>
  schedule.flatMap(({ action }) =>
    action.type === 'wordsShown' ? [action.count] : [],
  )

const INTENT = { stepCount: 4, wordCount: 40, isFallback: false }
const LONG = { stepCount: 3, wordCount: 400, isFallback: false }
const FALLBACK = { stepCount: 0, wordCount: 24, isFallback: true }

describe('buildSchedule', () => {
  test.each([INTENT, LONG, FALLBACK])(
    'never goes back in time (%o)',
    (input) => {
      const times = buildSchedule(input).map(({ at }) => at)
      expect(times).toEqual([...times].sort((a, b) => a - b))
    },
  )

  test('runs one step per tool, each within the dwell range', () => {
    const steps = ofType(buildSchedule(INTENT), 'stepDone')
    expect(steps).toHaveLength(INTENT.stepCount)
    steps.forEach(({ at }, i) => {
      const dwell = at - (i === 0 ? 0 : steps[i - 1].at)
      expect(dwell).toBeGreaterThanOrEqual(STEP_DWELL_MIN_MS)
      expect(dwell).toBeLessThanOrEqual(STEP_DWELL_MAX_MS)
    })
  })

  test('is deterministic', () => {
    expect(buildSchedule(INTENT)).toEqual(buildSchedule(INTENT))
  })

  test('streams after the last step, one word per tick', () => {
    const schedule = buildSchedule(INTENT)
    const lastStep = ofType(schedule, 'stepDone').at(-1)!
    const [start] = ofType(schedule, 'streamStart')
    expect(start.at).toBe(lastStep.at)
    const words = ofType(schedule, 'wordsShown')
    expect(words[0].at).toBe(start.at)
    expect(words[1].at - words[0].at).toBe(WORD_INTERVAL_MS)
    expect(wordCounts(schedule)).toEqual(
      Array.from({ length: INTENT.wordCount }, (_, i) => i + 1),
    )
  })

  test.each([INTENT, LONG, FALLBACK])(
    'shows every word on the last tick (%o)',
    (input) => {
      expect(wordCounts(buildSchedule(input)).at(-1)).toBe(input.wordCount)
    },
  )

  test('keeps a long reply within the cap', () => {
    const words = ofType(buildSchedule(LONG), 'wordsShown')
    expect(words.at(-1)!.at - words[0].at).toBeLessThanOrEqual(REPLY_MAX_MS)
    const counts = wordCounts(buildSchedule(LONG))
    const rising = [...new Set(counts)].sort((a, b) => a - b)
    expect(counts).toEqual(rising)
  })

  test('the fallback has no steps and starts after its delay', () => {
    const schedule = buildSchedule(FALLBACK)
    expect(ofType(schedule, 'stepDone')).toHaveLength(0)
    expect(ofType(schedule, 'streamStart')).toHaveLength(0)
    expect(schedule[0]).toEqual({
      at: FALLBACK_DELAY_MS,
      action: { type: 'wordsShown', count: 1 },
    })
  })

  test.each([INTENT, LONG, FALLBACK])('ends with answerDone (%o)', (input) => {
    const schedule = buildSchedule(input)
    expect(ofType(schedule, 'answerDone')).toHaveLength(1)
    expect(schedule.at(-1)!.action).toEqual({ type: 'answerDone' })
    expect(schedule.at(-1)!.at).toBe(schedule.at(-2)!.at)
  })

  test('keeps every reply length within the cap, rising to the end', () => {
    for (let wordCount = 1; wordCount <= 400; wordCount++) {
      const schedule = buildSchedule({ ...FALLBACK, wordCount })
      const words = ofType(schedule, 'wordsShown')
      const counts = wordCounts(schedule)
      expect(words.at(-1)!.at - words[0].at).toBeLessThanOrEqual(REPLY_MAX_MS)
      expect(counts.at(-1)).toBe(wordCount)
      expect(counts.every((c, i) => i === 0 || c > counts[i - 1])).toBe(true)
    }
  })

  test('keeps dwells in range past the end of the cycle', () => {
    const steps = ofType(
      buildSchedule({ ...INTENT, stepCount: 13 }),
      'stepDone',
    )
    expect(steps).toHaveLength(13)
    steps.forEach(({ at }, i) => {
      const dwell = at - (i === 0 ? 0 : steps[i - 1].at)
      expect(dwell).toBeGreaterThanOrEqual(STEP_DWELL_MIN_MS)
      expect(dwell).toBeLessThanOrEqual(STEP_DWELL_MAX_MS)
    })
  })

  test('handles an empty reply', () => {
    const schedule = buildSchedule({ ...INTENT, wordCount: 0 })
    expect(ofType(schedule, 'wordsShown')).toHaveLength(0)
    expect(schedule.at(-1)!.action).toEqual({ type: 'answerDone' })
  })
})

describe('playback through the reducer', () => {
  const play = (source: AskSource, input: ScheduleInput) =>
    buildSchedule(input).reduce(
      (state, { action }) => workspaceReducer(state, action),
      workspaceReducer(INITIAL_WORKSPACE, { type: 'ask', text: 'hi', source }),
    )

  test('an intent ends done with every step and word shown', () => {
    const source: AskSource = {
      kind: 'intent',
      intentId: 'projects',
      artifact: 'projects',
    }
    const state = play(source, LONG)
    expect(state.messages.at(-1)).toMatchObject({
      phase: 'done',
      stepsDone: LONG.stepCount,
      visibleWords: LONG.wordCount,
    })
    expect(state.isBusy).toBe(false)
    expect(state.canvas.active).toBe('projects')
  })

  test('the fallback ends done with every word shown', () => {
    const state = play({ kind: 'fallback' }, FALLBACK)
    expect(state.messages.at(-1)).toMatchObject({
      phase: 'done',
      stepsDone: 0,
      visibleWords: FALLBACK.wordCount,
    })
    expect(state.isBusy).toBe(false)
    expect(state.canvas).toBe(INITIAL_WORKSPACE.canvas)
  })
})

describe('step durations', () => {
  test('one dwell per step, each within the range', () => {
    ;[0, 1, 4, 9].forEach((count) => {
      const durations = stepDurations(count)
      expect(durations).toHaveLength(count)
      durations.forEach((ms) => {
        expect(ms).toBeGreaterThanOrEqual(STEP_DWELL_MIN_MS)
        expect(ms).toBeLessThanOrEqual(STEP_DWELL_MAX_MS)
      })
    })
  })

  test('the schedule waits exactly the shown durations', () => {
    const durations = stepDurations(LONG.stepCount)
    const times = ofType(buildSchedule(LONG), 'stepDone').map(({ at }) => at)
    let sum = 0
    expect(times).toEqual(durations.map((ms) => (sum += ms)))
  })

  test('the total is the time of the last step', () => {
    ;[1, 4, 7].forEach((stepCount) => {
      const steps = ofType(
        buildSchedule({ stepCount, wordCount: 10, isFallback: false }),
        'stepDone',
      )
      expect(stepsTotalMs(stepCount)).toBe(steps.at(-1)!.at)
    })
    expect(stepsTotalMs(0)).toBe(0)
  })

  test('four steps take the 1.4s the design shows', () => {
    expect(stepsTotalMs(4)).toBe(1430)
  })
})

describe('finalActions', () => {
  test('keeps every action in schedule order', () => {
    const schedule = buildSchedule(LONG)
    expect(finalActions(schedule)).toEqual(schedule.map(({ action }) => action))
  })

  test('dispatched at once, it reaches the same end as the timed run', () => {
    const source: AskSource = {
      kind: 'intent',
      intentId: 'projects',
      artifact: 'projects',
    }
    const asked = workspaceReducer(INITIAL_WORKSPACE, {
      type: 'ask',
      text: 'hi',
      source,
    })
    const end = finalActions(buildSchedule(LONG)).reduce(
      workspaceReducer,
      asked,
    )
    expect(end.messages.at(-1)).toMatchObject({
      phase: 'done',
      stepsDone: LONG.stepCount,
      visibleWords: LONG.wordCount,
    })
    expect(end.isBusy).toBe(false)
    expect(end.canvas.active).toBe('projects')
    expect(end.canvas.generating).toBeNull()
  })
})

describe('countWords', () => {
  test('counts whitespace-separated words', () => {
    expect(countWords('I build **AI** products')).toBe(4)
    expect(countWords('  spaced\n\tout   words ')).toBe(3)
    expect(countWords('   ')).toBe(0)
  })
})
