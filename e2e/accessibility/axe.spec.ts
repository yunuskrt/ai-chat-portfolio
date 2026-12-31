import AxeBuilder from '@axe-core/playwright'
import type { Page, TestInfo } from '@playwright/test'
import { expect, test } from '@e2e/support/fixtures'
import type { Workspace } from '@e2e/support/workspace'
import { ARTIFACT_IDS } from '@/lib/content/schemas'

const WCAG_A_AND_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const BLOCKING = ['serious', 'critical']
// Base UI's focus traps: nameless on purpose, so VoiceOver stays inside
const FOCUS_GUARDS = '[data-base-ui-focus-guard]'
const MISSING = '/en/missing'

type State = (workspace: Workspace) => Promise<unknown>

const STATES: Record<string, State> = {
  'the chat after an answer': async (workspace) => {
    await workspace.open()
    await workspace.ask('/projects')
    await workspace.idle()
  },
  'the slash menu': async (workspace) => {
    await workspace.open()
    await workspace.input.fill('/')
    await expect(workspace.menu).toBeVisible()
  },
  'the settings': async (workspace) => {
    await workspace.open()
    await workspace.settingsButton.click()
    await expect(workspace.settings).toBeVisible()
  },
  'a credential preview': async (workspace) => {
    const { copy, page } = workspace
    const { id, name } = copy.portfolio.certificates[0]
    await workspace.openArtifact('credentials')
    await workspace
      .card('credentials', id)
      .getByRole('button', {
        name: copy.t('artifacts.credentials.preview.open', { name }),
      })
      .click()
    await expect(page.getByRole('dialog', { name })).toBeVisible()
  },
  'the empty canvas': async ({ canvas, copy, open, page }) => {
    await open()
    await page
      .getByRole('button', { name: copy.t('workspace.view.hideChat') })
      .click()
    await expect(canvas).toBeVisible()
  },
  'the 404 page': ({ page }) => page.goto(MISSING),
}
for (const artifact of ARTIFACT_IDS)
  STATES[`the ${artifact} view`] = (workspace) =>
    workspace.openArtifact(artifact)

const MOBILE_STATES = Object.fromEntries(
  Object.entries(STATES).filter(([name]) => name !== 'the empty canvas'),
)

const scan = async (page: Page, testInfo: TestInfo) => {
  const { passes, violations } = await new AxeBuilder({ page })
    .withTags(WCAG_A_AND_AA)
    .exclude(FOCUS_GUARDS)
    .analyze()
  const found = violations.map(({ id, impact, nodes }) => ({
    id,
    impact: impact ?? 'unknown',
    where: nodes.map(({ target }) => target.join(' ')),
  }))
  const isBlocking = ({ impact }: { impact: string }) =>
    BLOCKING.includes(impact)
  for (const { id, impact } of found.filter((item) => !isBlocking(item)))
    testInfo.annotations.push({ type: `axe ${impact}`, description: id })

  // A scan that checked nothing would pass too
  expect(passes.length).toBeGreaterThan(0)
  expect(found.filter(isBlocking)).toEqual([])
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe, ${colorScheme}`, () => {
    test.use({ colorScheme, missingPath: MISSING })

    for (const [name, reach] of Object.entries(STATES))
      test(name, async ({ page, workspace }, testInfo) => {
        await reach(workspace)
        await scan(page, testInfo)
      })

    test.describe('phone', { tag: '@mobile' }, () => {
      for (const [name, reach] of Object.entries(MOBILE_STATES))
        test(name, async ({ page, workspace }, testInfo) => {
          await reach(workspace)
          await scan(page, testInfo)
        })
    })
  })
}
