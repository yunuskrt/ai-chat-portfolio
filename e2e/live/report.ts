import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { LiveAnswer } from '@e2e/live/live-answer'
import type { LiveQuestion } from '@e2e/live/questions'

export const REPORT_PATH = 'test-results/live-model.md'

export type LiveResult = {
  question: LiveQuestion
  answer: LiveAnswer
  ms: number
  problems: string[]
}

const describeResult = (
  { answer, ms, problems, question }: LiveResult,
  index: number,
) => {
  const { artifact, citations, focus, reply } = answer
  const tags = citations.map((cited) => `${cited.artifact}#${cited.anchor}`)
  return [
    `## ${index + 1}. ${question.text} (${question.locale.toUpperCase()})`,
    '',
    `- Result: ${problems.length === 0 ? 'pass' : `FAIL: ${problems.join('; ')}`}`,
    `- View: ${artifact ?? 'none'}`,
    `- Tags: ${tags.join(', ') || 'none'}`,
    `- Focus: ${focus ?? 'none'}`,
    `- Time: ${(ms / 1000).toFixed(1)}s`,
    '',
    ...reply.split('\n').map((line) => `> ${line}`),
    '',
  ].join('\n')
}

// Written after every question, so a stopped run keeps what it has
export const writeReport = async (results: LiveResult[], total: number) => {
  const passed = results.filter(({ problems }) => problems.length === 0).length
  const summary = `${passed} passed of ${results.length} asked, ${total} planned.`
  const head = `# Live model check, ${new Date().toISOString()}\n\n${summary}\n`
  await mkdir(dirname(REPORT_PATH), { recursive: true })
  await writeFile(
    REPORT_PATH,
    [head, ...results.map(describeResult)].join('\n'),
  )
}
