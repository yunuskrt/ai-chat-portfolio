import { expect, test } from '@e2e/support/fixtures'
import { createCopy } from '@e2e/support/copy'
import { CV_COMMAND, HELP_COMMAND } from '@/lib/chat/artifacts'
import { listCommands } from '@/lib/chat/commands'

const COPY = createCopy('en')
const COMMANDS = listCommands(COPY.chat.intents, 'en')

test('the menu filters and works from the keyboard', async ({
  page,
  workspace,
}) => {
  const { input, menu } = workspace
  const options = menu.getByRole('option')
  await workspace.open()

  await page.keyboard.press('/')
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('')

  await input.press('/')
  await expect(options).toHaveCount(COMMANDS.length)
  await expect(options.first()).toHaveAttribute('aria-selected', 'true')
  await input.press('ArrowDown')
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true')
  await input.press('ArrowUp')
  await input.press('ArrowUp')
  await expect(options.last()).toHaveAttribute('aria-selected', 'true')

  await input.press('Escape')
  await expect(menu).toBeHidden()

  await input.fill('/pro')
  await expect(options).toHaveCount(1)
  await input.press('Tab')
  await expect(input).toHaveValue('/projects')
  await expect(input).toBeFocused()

  await input.fill('/pro')
  await input.press('Shift+Tab')
  await expect(input).not.toBeFocused()

  await input.fill('/pro')
  await input.press('Enter')
  await workspace.idle()
  await expect(workspace.question()).toContainText('/projects')
  await expect(input).toHaveValue('')
})

for (const { command, artifact, reply } of COPY.chat.intents.flatMap(
  (intent) => (intent.slash ? [{ ...intent, command: intent.slash }] : []),
)) {
  test(`${command} opens its view`, async ({ copy, workspace }) => {
    await workspace.open()
    await workspace.ask(command)
    await workspace.idle()

    await expect(workspace.question()).toContainText(command)
    await expect(workspace.answer()).toContainText(copy.plain(reply))
    await workspace.seeMore(artifact).click()
    await expect(workspace.view(artifact)).toBeVisible()
  })
}

test('/cv downloads the CV without an answer', async ({ page, workspace }) => {
  await workspace.open()
  const download = page.waitForEvent('download')
  await workspace.ask(CV_COMMAND)

  expect((await download).suggestedFilename()).toBe('cv.pdf')
  await expect(workspace.questions()).toHaveCount(0)
  await expect(workspace.answers()).toHaveCount(1)
})

test('/badges is hidden while there are no badges', async ({
  copy,
  workspace,
}) => {
  test.skip(copy.portfolio.badges.length > 0, 'There are badges now')
  await workspace.open()
  await workspace.input.fill('/badges')
  await expect(workspace.menu).toBeHidden()

  await workspace.input.press('Enter')
  await expect(workspace.answer()).toContainText(copy.plain(copy.chat.fallback))
})

test('/help lists every command, each one clickable', async ({
  copy,
  workspace,
}) => {
  await workspace.open()
  await workspace.ask(HELP_COMMAND)
  await workspace.idle()

  await expect(workspace.answer()).toContainText(
    copy.plain(copy.chat.help.reply),
  )
  const rows = workspace
    .answer()
    .getByRole('group', { name: copy.t('chat.slash.title') })
    .getByRole('button')
  await expect(rows).toHaveCount(COMMANDS.length)
  for (const [index, { command }] of COMMANDS.entries()) {
    await expect(rows.nth(index)).toContainText(command)
  }

  await rows.filter({ hasText: '/projects' }).click()
  await workspace.idle()
  await expect(workspace.answer()).toContainText(
    copy.plain(copy.intent('projects').reply),
  )
})

test('/theme changes the colours without an answer', async ({
  page,
  workspace,
}) => {
  const root = page.locator('html')
  await workspace.open()

  await workspace.ask('/theme dark')
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await workspace.ask('/theme light')
  await expect(root).toHaveAttribute('data-theme', 'light')
  await workspace.ask('/theme system')
  await expect(root).not.toHaveAttribute('data-theme')
  await expect(workspace.questions()).toHaveCount(0)
})

test('/lang restarts the workspace in that language', async ({
  page,
  workspace,
}) => {
  const turkish = createCopy('tr')
  await workspace.open()
  await workspace.ask('/projects')
  await workspace.idle()
  await workspace.ask('/lang tr')

  await expect(page).toHaveURL(/\/tr$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  const messages = page.getByRole('region', {
    name: turkish.t('workspace.panes.messages'),
  })
  await expect(messages).toContainText(turkish.plain(turkish.chat.intro))
  await expect(messages).not.toContainText('/projects')
})

for (const command of ['/theme blue', '/lang de', '/theme', '/nope']) {
  test(`"${command}" gets the fallback`, async ({ copy, workspace }) => {
    await workspace.open()
    await workspace.input.fill(command)
    // Closes the menu, which would complete "/theme"
    await workspace.input.press('Escape')
    await workspace.input.press('Enter')

    await expect(workspace.answer()).toContainText(
      copy.plain(copy.chat.fallback),
    )
    await expect(workspace.seeMore('summary')).toHaveCount(0)
  })
}
