import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@e2e/support/fixtures'
import { THEME_ATTRIBUTE } from '@/lib/theme/preference'

// More stops than the page has between any two controls used here
const MAX_STOPS = 60

const isFocused = (control: Locator) =>
  control.evaluate((element) => element === document.activeElement)

// The text field shows its focus on the row around it
const expectVisibleFocus = async (page: Page) => {
  const isShown = await page.evaluate(() => {
    const focused = document.activeElement!
    const { outlineStyle, outlineWidth } = getComputedStyle(focused)
    if (outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2) return true
    const row = focused.closest('form')
    return row !== null && getComputedStyle(row).boxShadow !== 'none'
  })
  expect(isShown, 'the focus is visible').toBe(true)
}

const tabTo = async (page: Page, control: Locator, key = 'Tab') => {
  await expect(control).toBeVisible()
  for (let stop = 0; stop < MAX_STOPS; stop += 1) {
    await page.keyboard.press(key)
    if (await isFocused(control)) return expectVisibleFocus(page)
  }
  throw new Error(`${control} can't be reached with ${key}`)
}

test('the whole visit works without a mouse', async ({
  copy,
  page,
  workspace,
}) => {
  const { citations } = copy.intent('projects')
  const { keyboard } = page
  await workspace.open()
  await tabTo(page, workspace.input)
  await keyboard.type('/projects')
  await keyboard.press('Enter')
  await workspace.idle()

  await tabTo(page, workspace.seeMore('projects'), 'Shift+Tab')
  await keyboard.press('Enter')
  await expect(workspace.view('projects')).toBeVisible()

  const last = citations.at(-1)!
  await tabTo(page, workspace.tag(copy.tag(last)))
  await keyboard.press('Enter')
  await workspace.landedOn('projects', last.anchor)

  await tabTo(page, workspace.settingsButton, 'Shift+Tab')
  await keyboard.press('Enter')
  await tabTo(page, workspace.theme('dark'))
  await keyboard.press('Space')
  await expect(page.locator('html')).toHaveAttribute(THEME_ATTRIBUTE, 'dark')
  await keyboard.press('Escape')
  await expect(workspace.settings).toBeHidden()
  await expect(workspace.settingsButton).toBeFocused()

  await tabTo(page, workspace.tab('projects'))
  await keyboard.press('Delete')
  await expect(workspace.tabs()).toHaveCount(0)
  await expect(
    workspace.canvas.getByRole('button', { name: 'projects.tsx' }),
  ).toBeFocused()
  await expectVisibleFocus(page)
})
