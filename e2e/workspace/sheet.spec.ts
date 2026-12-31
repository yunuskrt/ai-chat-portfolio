import { expect, test } from '@e2e/support/fixtures'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'

// More stops than the sheet has, so the focus must have gone round
const TAB_STOPS = 40

test.describe('mobile sheet', { tag: '@mobile' }, () => {
  test('See more opens it and three ways close it', async ({
    copy,
    page,
    workspace,
  }) => {
    const link = workspace.seeMore('summary')
    const sheet = workspace.sheet()
    const closers = {
      close: () => workspace.closeSheet(),
      escape: () => page.keyboard.press('Escape'),
      scrim: () => page.mouse.click(100, 20),
    }
    await workspace.open()
    await expect(sheet).toHaveCount(0)

    for (const [way, closeBy] of Object.entries(closers)) {
      await link.click()
      await expect(sheet, way).toBeVisible()
      await expect(
        sheet.getByRole('heading', {
          name: copy.t('workspace.artifacts.summary'),
        }),
      ).toBeVisible()
      await expect(sheet).toContainText(ARTIFACT_FILES.summary)
      await closeBy()
      await expect(sheet, way).toBeHidden()
      await expect(link, way).toBeFocused()
    }
  })

  test('closing it returns to the tag that opened it', async ({
    copy,
    workspace,
  }) => {
    const { citations } = copy.intent('projects')
    const tag = workspace.tag(copy.tag(citations[0]))
    await workspace.open()
    await workspace.ask('/projects')
    await workspace.idle()
    await tag.click()
    await expect(workspace.sheet()).toBeVisible()
    await workspace.closeSheet()
    await expect(tag).toBeFocused()
  })

  test('closing it returns to the settings it was opened from', async ({
    copy,
    workspace,
  }) => {
    await workspace.open()
    await workspace.settingsButton.click()
    await workspace.settings
      .getByRole('button', { name: copy.t('workspace.header.contact') })
      .click()
    await expect(workspace.view('contact')).toBeVisible()
    await workspace.closeSheet()
    await expect(workspace.settingsButton).toBeFocused()
  })

  test('chips switch between the opened files', async ({ copy, workspace }) => {
    const sheet = workspace.sheet()
    const chips = sheet
      .getByRole('group', { name: copy.t('workspace.canvas.tabs') })
      .getByRole('button')
    await workspace.open()
    await workspace.seeMore('summary').click()
    await expect(sheet).toBeVisible()
    await expect(chips).toHaveCount(0)
    await workspace.closeSheet()
    await workspace.ask('/projects')
    await workspace.idle()
    await workspace.seeMore('projects').click()

    await expect(chips).toHaveText(['summary.tsx', 'projects.tsx'])
    await expect(chips.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await chips.first().click()
    await expect(chips.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(sheet).toContainText(copy.portfolio.profile.pitch)
    await expect(sheet).not.toContainText(copy.portfolio.projects[0].summary)
  })

  test('the focus stays inside', async ({ page, workspace }) => {
    const sheet = workspace.sheet()
    await workspace.open()
    await workspace.seeMore('summary').click()
    await expect(sheet).toBeVisible()

    const outside: string[] = []
    const stops = new Set<string>()
    for (let stop = 0; stop < TAB_STOPS; stop += 1) {
      await page.keyboard.press('Tab')
      const place = await sheet.evaluate((dialog) => {
        const focused = document.activeElement
        if (!focused || focused === document.body) return null
        // The guards around a dialog hand the focus back inside
        if (focused.hasAttribute('data-base-ui-focus-guard')) return null
        return dialog.contains(focused) ? null : focused.outerHTML
      })
      if (place) outside.push(place)
      stops.add(await page.locator(':focus').evaluate((e) => e.outerHTML))
    }
    expect(outside).toEqual([])
    // Tab has to move, or nothing was proven
    expect(stops.size).toBeGreaterThan(1)
  })
})
