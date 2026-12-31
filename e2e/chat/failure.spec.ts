import { show, step, text } from '@e2e/support/events'
import { expect, test } from '@e2e/support/fixtures'
import type { ModelMock } from '@e2e/support/mock-chat'
import type { Workspace } from '@e2e/support/workspace'
import { CHAT_ENDPOINT } from '@/lib/agent/client'
import { MODEL_FIRST_EVENT_MS } from '@/lib/chat/timing'

// Matches the "projects" intent, so its saved answer steps in
const QUESTION = 'Which projects have you built?'
const PARTIAL = 'This half of an answer must go.'

const expectSavedAnswer = async (workspace: Workspace) => {
  const { artifact, citations, id, reply } = workspace.copy.intent('projects')
  await workspace.idle()
  await expect(workspace.notice).toBeVisible()
  await expect(workspace.answers()).toHaveCount(2)
  await expect(workspace.answer()).toContainText(workspace.copy.plain(reply))
  await expect(workspace.answer()).not.toContainText(PARTIAL)
  await expect(workspace.answer()).not.toContainText(/error|failed/i)
  await expect(workspace.tags()).toHaveText(citations.map(workspace.copy.tag))
  await expect(workspace.followUps).toHaveText(workspace.copy.followUps(id))
  await workspace.seeMore(artifact).click()
  await expect(workspace.view(artifact)).toBeVisible()
  await expect(workspace.tabs()).toHaveCount(1)
}

const FAILURES: Record<string, (model: ModelMock) => Promise<void>> = {
  'at the start': (model) => model.send({ type: 'error', reason: 'failed' }),
  halfway: async (model) => {
    await model.send(step('read', 'contact.json'), show('contact', []))
    await model.send(text(PARTIAL))
    await model.send({ type: 'error', reason: 'failed' })
  },
  'when the connection drops': async (model) => {
    await model.send(text(PARTIAL))
    await model.end()
  },
  'at the usage limit': (model) => model.refuse(429),
}

for (const [moment, fail] of Object.entries(FAILURES)) {
  test(`the saved answer steps in ${moment}`, async ({ model, workspace }) => {
    await workspace.open()
    await workspace.ask(QUESTION)
    await fail(model)
    await expectSavedAnswer(workspace)
  })
}

test('the saved answer steps in after 15 silent seconds', async ({
  model,
  page,
  workspace,
}) => {
  await workspace.openStopped()
  await workspace.ask(QUESTION)
  await model.asked()

  await page.clock.runFor(MODEL_FIRST_EVENT_MS - 1000)
  await expect(workspace.notice).toHaveCount(0)
  await expect(workspace.input).not.toBeEditable()
  await page.clock.runFor(1000)
  await expectSavedAnswer(workspace)
})

test('an unmatched question gets the fallback and keeps the canvas', async ({
  copy,
  model,
  workspace,
}) => {
  await workspace.open()
  await workspace.seeMore('summary').click()
  await workspace.ask('Will it rain tomorrow?')
  await model.refuse(429)
  await workspace.idle()

  await expect(workspace.notice).toBeVisible()
  await expect(workspace.answer()).toContainText(copy.plain(copy.chat.fallback))
  await expect(workspace.tags()).toHaveCount(0)
  await expect(workspace.tabs()).toHaveCount(1)
  await expect(workspace.view('summary')).toBeVisible()
})

test.describe('the real endpoint', () => {
  test.use({ allowEndpoint: true })

  // The test server has no OpenAI key, so it can only fail
  test('without a key, the saved answer appears', async ({
    page,
    workspace,
  }) => {
    await workspace.open()
    const answered = page.waitForResponse(`**${CHAT_ENDPOINT}`)
    await workspace.ask(QUESTION)
    expect((await answered).status()).toBe(200)
    await expectSavedAnswer(workspace)
  })

  test('without a key, it answers with an error event', async ({ request }) => {
    const response = await request.post(CHAT_ENDPOINT, {
      data: { locale: 'en', messages: [{ role: 'user', content: QUESTION }] },
    })
    expect(await response.json()).toEqual({ type: 'error', reason: 'failed' })
  })
})
