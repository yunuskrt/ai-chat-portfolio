import { describe, expect, test } from 'vitest'
import type { AnswerPhase } from '@/lib/chat/reducer'
import { formatStep, stepStatus } from '@/lib/chat/steps'
import { getChat } from '@/lib/content/load'
import { LOCALES } from '@/i18n/locales'

const statuses = (count: number, phase: AnswerPhase, stepsDone: number) =>
  Array.from({ length: count }, (_, index) =>
    stepStatus(index, { isRunning: phase === 'steps', stepsDone }),
  )

const liveStatuses = (count: number, stepsDone: number, isRunning = true) =>
  Array.from({ length: count }, (_, index) =>
    stepStatus(index, { isRunning, stepsDone }),
  )

describe('stepStatus', () => {
  test('while working: done, then one running, then waiting', () => {
    expect(statuses(4, 'steps', 0)).toEqual([
      'running',
      'waiting',
      'waiting',
      'waiting',
    ])
    expect(statuses(4, 'steps', 2)).toEqual([
      'done',
      'done',
      'running',
      'waiting',
    ])
  })

  test('exactly one step runs at a time while working', () => {
    for (let done = 0; done < 4; done += 1) {
      expect(
        statuses(4, 'steps', done).filter((s) => s === 'running'),
      ).toHaveLength(1)
    }
  })

  test('a live step still runs after the reply has started', () => {
    expect(liveStatuses(2, 1)).toEqual(['done', 'running'])
    expect(liveStatuses(2, 2)).toEqual(['done', 'done'])
    expect(liveStatuses(2, 1, false)).toEqual(['done', 'done'])
  })

  test('every step is done once the answer streams or ends', () => {
    expect(statuses(4, 'streaming', 4)).toEqual(Array(4).fill('done'))
    expect(statuses(4, 'done', 4)).toEqual(Array(4).fill('done'))
  })

  test('past the steps phase nothing waits, even with a low count', () => {
    expect(statuses(3, 'streaming', 0)).toEqual(Array(3).fill('done'))
  })
})

describe('formatStep', () => {
  test('a file argument stays bare', () => {
    expect(formatStep({ tool: 'read', arg: 'projects.json' })).toEqual({
      fn: 'read',
      arg: 'projects.json',
    })
  })

  test('any other argument is quoted', () => {
    expect(formatStep({ tool: 'search_knowledge', arg: 'projects' })).toEqual({
      fn: 'search_knowledge',
      arg: '"projects"',
    })
  })

  test.each(LOCALES)('%s: every step in chat.json formats', (locale) => {
    getChat(locale).intents.forEach(({ id, steps }) => {
      expect(steps.length, id).toBeGreaterThan(0)
      steps.forEach((step) => {
        const { fn, arg } = formatStep(step)
        expect(fn, id).not.toBe('')
        expect(arg.length, id).toBeGreaterThan(0)
      })
    })
  })

  test('steps are identifiers, the same in every locale', () => {
    const [en, ...others] = LOCALES.map((locale) =>
      getChat(locale).intents.map(({ steps }) => steps),
    )
    others.forEach((steps) => expect(steps).toEqual(en))
  })
})
