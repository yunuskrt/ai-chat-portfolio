import { createCopy } from '@e2e/support/copy'
import { expect, test } from '@e2e/support/fixtures'
import { Workspace } from '@e2e/support/workspace'
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from '@/lib/theme/preference'

// The ground colour of each theme (context/theme.md)
const LIGHT = 'rgb(246, 245, 242)'
const DARK = 'rgb(18, 18, 17)'

test('the gear opens the settings in the chat and on the canvas', async ({
  copy,
  page,
  workspace,
}) => {
  const { canvas, chat, settings, settingsButton } = workspace
  await workspace.open()

  for (const pane of [chat, canvas]) {
    const gear = pane.getByRole('button', {
      name: copy.t('workspace.settings'),
    })
    await expect(settingsButton).toHaveCount(1)
    await gear.click()
    await expect(settings).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(settings).toBeHidden()
    await expect(gear).toBeFocused()
    if (pane === chat)
      await chat
        .getByRole('button', { name: copy.t('workspace.view.hideChat') })
        .click()
  }
})

test(
  'the gear opens the settings in the mobile header',
  { tag: '@mobile' },
  async ({ copy, page, workspace }) => {
    const { header, settings, settingsButton } = workspace
    await workspace.open()

    await expect(settingsButton).toHaveCount(1)
    const gear = header.getByRole('button', {
      name: copy.t('workspace.settings'),
    })
    await gear.click()
    await expect(settings).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(settings).toBeHidden()
    await expect(gear).toBeFocused()
  },
)

test('the theme follows the system until one is chosen', async ({
  page,
  workspace,
}) => {
  const body = page.locator('body')
  const root = page.locator('html')
  const ground = (colour: string) =>
    expect(body).toHaveCSS('background-color', colour)
  await workspace.open()
  await ground(LIGHT)
  await page.emulateMedia({ colorScheme: 'dark' })
  await ground(DARK)

  await workspace.settingsButton.click()
  await expect(workspace.theme('system')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await workspace.theme('light').click()
  await ground(LIGHT)
  await expect(workspace.theme('light')).toHaveAttribute('aria-pressed', 'true')
  await workspace.theme('dark').click()
  await ground(DARK)
  await page.emulateMedia({ colorScheme: 'light' })
  await ground(DARK)

  await page.reload()
  await workspace.ready()
  await ground(DARK)

  await workspace.settingsButton.click()
  await expect(workspace.theme('dark')).toHaveAttribute('aria-pressed', 'true')
  await workspace.theme('system').click()
  await expect(root).not.toHaveAttribute(THEME_ATTRIBUTE)
  await ground(LIGHT)
  await page.emulateMedia({ colorScheme: 'dark' })
  await ground(DARK)
})

test('a chosen theme is set before the page is drawn', async ({
  page,
  workspace,
}) => {
  await page.addInitScript(
    ([key, attribute]) => {
      localStorage.setItem(key, 'dark')
      // Nothing can be drawn before there is a body
      new MutationObserver((_, observer) => {
        if (!document.body) return
        observer.disconnect()
        const early = document.documentElement.getAttribute(attribute)
        Object.assign(window, { early })
      }).observe(document, { childList: true, subtree: true })
    },
    [THEME_STORAGE_KEY, THEME_ATTRIBUTE] as const,
  )
  await workspace.open()

  expect(
    await page.evaluate(() => (window as unknown as { early: string }).early),
  ).toBe('dark')
})

test(
  'a new language restarts the workspace and is remembered',
  { tag: '@both' },
  async ({ copy, isMobile, page, workspace }) => {
    const turkish = createCopy('tr')
    const restarted = new Workspace(page, turkish, isMobile)
    await workspace.open()
    await workspace.tapChip(copy.intent('projects').chipLabel!)
    await workspace.idle()
    await workspace.seeMore('projects').click()
    await expect(workspace.view('projects')).toBeVisible()
    await workspace.closeSheet()
    await workspace.chooseLanguage('tr')

    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    await expect(restarted.answers()).toHaveCount(1)
    await expect(restarted.answer()).toContainText(
      turkish.plain(turkish.chat.intro),
    )
    await expect(restarted.questions()).toHaveCount(0)
    await expect(restarted.view('projects')).toHaveCount(0)

    await page.goto('/')
    await expect(page).toHaveURL(/\/tr$/)
  },
)
