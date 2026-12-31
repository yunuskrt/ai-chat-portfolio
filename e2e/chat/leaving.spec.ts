import type { Page } from '@playwright/test'
import { text } from '@e2e/support/events'
import { expect, test, WITH_MOTION } from '@e2e/support/fixtures'
import type { Workspace } from '@e2e/support/workspace'

// The menus need a little time; three steps end before the answer does
const MENU_STEP_MS = 200

type Tick = () => Promise<void>

const goToTurkish = async (
  { copy, page }: Workspace,
  tick: Tick = async () => {},
) => {
  await page.getByRole('button', { name: copy.t('workspace.settings') }).click()
  await tick()
  await page
    .getByRole('combobox', { name: copy.t('workspace.language.label') })
    .click()
  await tick()
  await page
    .getByRole('option', { name: copy.t('workspace.language.names.tr') })
    .click()
  await tick()
  await expect(page).toHaveURL(/\/tr$/)
}

const goBack = async (page: Page) => {
  await page.goBack()
  await expect(page).toHaveURL(/\/en$/)
}

test.describe('with motion', () => {
  test.use(WITH_MOTION)

  test('Back finds a finished chip answer', async ({
    copy,
    page,
    workspace,
  }) => {
    const { artifact, chipLabel, reply } = copy.intent('projects')
    // Stepped clock: the answer can't finish before the visitor leaves
    await workspace.openStopped()
    await workspace.tapChip(chipLabel!)
    await expect(workspace.answer()).toContainText(copy.t('chat.steps.working'))
    await goToTurkish(workspace, () => page.clock.runFor(MENU_STEP_MS))
    await goBack(page)

    await workspace.idle()
    await expect(workspace.answer()).toContainText(copy.plain(reply))
    await expect(workspace.seeMore(artifact)).toBeVisible()
    await page.clock.resume()
    await workspace.tapChip(copy.intent('contact').chipLabel!)
    await workspace.idle()
    await expect(workspace.answer()).toContainText(
      copy.plain(copy.intent('contact').reply),
    )
  })
})

test('Back finds the saved answer of a cut-off model answer', async ({
  copy,
  model,
  page,
  workspace,
}) => {
  await workspace.open()
  await workspace.ask('Which projects have you built?')
  await model.send(text('I have built'))
  await expect(workspace.answer()).toContainText('I have built')
  await goToTurkish(workspace)
  await goBack(page)

  await workspace.idle()
  await expect(workspace.notice).toBeVisible()
  await expect(workspace.answer()).toContainText(
    copy.plain(copy.intent('projects').reply),
  )
  await workspace.ask('Where are you based?')
  await model.answer(text('In Türkiye.'))
  await workspace.idle()
  await expect(workspace.answer()).toContainText('In Türkiye.')
})
