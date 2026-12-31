import { setTimeout as pause } from 'node:timers/promises'
import {
  findProblems,
  readAnswer,
  recordAnswers,
  type LiveAnswer,
} from '@e2e/live/live-answer'
import { LIVE_QUESTIONS } from '@e2e/live/questions'
import { writeReport, type LiveResult } from '@e2e/live/report'
import { createCopy } from '@e2e/support/copy'
import { expect, test } from '@e2e/support/fixtures'
import { SECOND } from '@e2e/support/server'
import { Workspace } from '@e2e/support/workspace'
import { CHAT_ENDPOINT } from '@/lib/agent/client'

const QUESTION_LIMIT_MS = 30 * SECOND
// Under the site's own limit of 10 questions a minute
const PAUSE_MS = 7 * SECOND

test.use({ allowEndpoint: true })

// What the visitor sees has to match what the model sent
const checkPage = async (workspace: Workspace, answer: LiveAnswer) => {
  const { artifact, citations, focus, reply } = answer
  const shown = workspace.copy.plain(reply).split('\n')[0]
  await expect(workspace.answer()).toContainText(shown)
  await expect(workspace.tags()).toHaveText(citations.map(workspace.copy.tag))
  if (!artifact) return
  await workspace.seeMore(artifact).click()
  await expect(workspace.view(artifact)).toBeVisible()
  if (focus) await workspace.landedOn(artifact, focus)
}

test('the real model answers each question once', async ({ page }) => {
  const results: LiveResult[] = []
  // Clears the report of an earlier run
  await writeReport(results, LIVE_QUESTIONS.length)
  // The browser lets one call through per question, whatever the app does
  let callsLeft = 0
  await page.route(`**${CHAT_ENDPOINT}`, (route) => {
    callsLeft -= 1
    return callsLeft < 0 ? route.abort() : route.continue()
  })
  await recordAnswers(page)

  for (const [index, question] of LIVE_QUESTIONS.entries()) {
    if (index > 0) await pause(PAUSE_MS)
    // An error in a step ends the run: no later question is asked
    await test.step(
      `${index + 1}. ${question.text}`,
      async () => {
        const workspace = new Workspace(
          page,
          createCopy(question.locale),
          false,
        )
        await workspace.open()
        callsLeft = 1
        const started = performance.now()
        await workspace.ask(question.text)
        await expect(workspace.input).toBeEditable({
          timeout: QUESTION_LIMIT_MS,
        })
        const ms = performance.now() - started
        await expect(workspace.notice, 'answers are paused').toHaveCount(0)

        const answer = await readAnswer(page)
        const problems = findProblems(question, answer)
        await checkPage(workspace, answer).catch((error: Error) =>
          problems.push(`page: ${error.message.split('\n')[0]}`),
        )
        results.push({ question, answer, ms, problems })
        await writeReport(results, LIVE_QUESTIONS.length)
      },
      { timeout: QUESTION_LIMIT_MS },
    )
  }

  expect(results.flatMap(({ problems }) => problems)).toEqual([])
})
