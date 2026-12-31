import type { Page } from '@playwright/test'
import { show, step, text } from '@e2e/support/events'
import { expect, test, WITH_MOTION } from '@e2e/support/fixtures'
import type { ModelMock } from '@e2e/support/mock-chat'
import type { Workspace } from '@e2e/support/workspace'

const running = (page: Page) =>
  page.evaluate(() => document.getAnimations().length)

// Spinner, caret and skeleton all show in the middle of a model answer
const stopMidAnswer = async (workspace: Workspace, model: ModelMock) => {
  await workspace.open()
  if (!workspace.isMobile) await workspace.seeMore('summary').click()
  await workspace.ask('Tell me about Lineup')
  await model.send(
    step('render', 'projects.tsx'),
    show('projects', []),
    text('Lineup is'),
  )
  await expect(workspace.answer()).toContainText('Lineup is')
}

test(
  'with reduced motion everything appears at once',
  { tag: '@both' },
  async ({ copy, isMobile, page, workspace }) => {
    const { artifact, chipLabel, reply } = copy.intent('projects')
    // Time stands still, so nothing here can be waiting for a timer
    await workspace.openStopped()
    await workspace.tapChip(chipLabel!)
    await workspace.idle()
    await expect(workspace.answer()).toContainText(copy.plain(reply))
    await workspace.seeMore(artifact).click()
    await expect(workspace.view(artifact)).toBeVisible()
    expect(await running(page)).toBe(0)
    if (isMobile) return

    await page
      .getByRole('button', { name: copy.t('workspace.view.hideChat') })
      .click()
    await expect(workspace.chat).toBeHidden()
    expect(await running(page)).toBe(0)
  },
)

test(
  'with reduced motion a running answer has no moving part',
  { tag: '@both' },
  async ({ model, page, workspace }) => {
    await stopMidAnswer(workspace, model)
    expect(await running(page)).toBe(0)
  },
)

test.describe('with motion', () => {
  test.use(WITH_MOTION)

  // Proves that the check above can see a moving part
  test('a running answer moves', async ({ model, page, workspace }) => {
    await stopMidAnswer(workspace, model)
    expect(await running(page)).toBeGreaterThan(0)
  })
})
