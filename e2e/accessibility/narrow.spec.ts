import type { Locator } from '@playwright/test'
import { expect, test } from '@e2e/support/fixtures'
import { LOCALES } from '@/i18n/locales'
import { ARTIFACT_IDS } from '@/lib/content/schemas'

const TOUCH_TARGET_PX = 44

// Kept small: the "On this page" links and an address inside its row
const SMALL_ON_PURPOSE = ':not(nav a, a[href^="mailto:"])'
const TOUCH_TARGETS = `:is(a, button, summary)${SMALL_ON_PURPOSE}:visible`

// An ::after can stretch the touch area past what the button shows
const smallButtons = (area: Locator) =>
  area.locator(TOUCH_TARGETS).evaluateAll(
    (buttons, minimum) =>
      buttons.flatMap((button) => {
        const { height: shown, width } = button.getBoundingClientRect()
        const { bottom, position, top } = getComputedStyle(button, '::after')
        const extra =
          position === 'absolute' ? -parseFloat(top) - parseFloat(bottom) : 0
        const height = shown + extra
        const isSmall =
          Math.round(height) < minimum || Math.round(width) < minimum
        const name = button.getAttribute('aria-label') ?? button.textContent
        return isSmall ? [`${name}: ${width} × ${height}`] : []
      }),
    TOUCH_TARGET_PX,
  )

for (const appLocale of LOCALES) {
  test.describe(`${appLocale} at 360px`, { tag: '@mobile' }, () => {
    test.use({ appLocale, viewport: { width: 360, height: 640 } })

    test('the chat fits and its buttons are big enough', async ({
      copy,
      page,
      workspace,
    }) => {
      await workspace.open()
      await workspace.tapChip(copy.intent('projects').chipLabel!)
      await workspace.idle()
      await workspace.chatFitsWidth()
      expect(await smallButtons(page.locator('body'))).toEqual([])
      await workspace.settingsButton.click()
      await expect(workspace.settings).toBeVisible()
      expect(await smallButtons(workspace.settings)).toEqual([])
    })

    for (const artifact of ARTIFACT_IDS) {
      test(`the ${artifact} sheet fits and its buttons are big enough`, async ({
        workspace,
      }) => {
        const view = await workspace.openArtifact(artifact)
        await workspace.fitsWidth(artifact)
        expect(await smallButtons(view)).toEqual([])
      })
    }
  })
}
