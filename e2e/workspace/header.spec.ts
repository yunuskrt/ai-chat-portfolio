import { expect, test } from '@e2e/support/fixtures'
import type { ArtifactId } from '@/lib/content/schemas'

const SHORTCUTS = {
  everything: 'workspace.header.showEverything',
  contact: 'workspace.header.contact',
} as const satisfies Partial<Record<ArtifactId, string>>

const ARTIFACTS = Object.keys(SHORTCUTS) as (keyof typeof SHORTCUTS)[]

test('a wide header has its shortcuts as buttons', async ({
  copy,
  workspace,
}) => {
  const { header } = workspace
  await workspace.open()

  await expect(
    header.getByRole('link', { name: copy.t('workspace.header.downloadCv') }),
  ).toBeVisible()
  await expect(
    header.getByRole('button', { name: copy.t('workspace.header.more') }),
  ).toHaveCount(0)
  for (const artifact of ARTIFACTS) {
    await header
      .getByRole('button', { name: copy.t(SHORTCUTS[artifact]) })
      .click()
    await expect(workspace.view(artifact)).toBeVisible()
  }
})

test.describe('at 900px', () => {
  test.use({ viewport: { width: 900, height: 800 } })

  test('the shortcuts sit in a menu', async ({ copy, page, workspace }) => {
    const { header } = workspace
    await workspace.open()

    await expect(
      header.getByRole('link', { name: copy.t('workspace.header.downloadCv') }),
    ).toBeVisible()
    for (const artifact of ARTIFACTS) {
      const name = copy.t(SHORTCUTS[artifact])
      await expect(header.getByRole('button', { name })).toHaveCount(0)
      await header
        .getByRole('button', { name: copy.t('workspace.header.more') })
        .click()
      await page.getByRole('menuitem', { name }).click()
      await expect(workspace.view(artifact)).toBeVisible()
    }
  })
})

test.describe('at 375px', () => {
  test.use({ viewport: { width: 375, height: 667 } })

  test(
    'the shortcuts sit in the settings',
    { tag: '@mobile' },
    async ({ copy, workspace }) => {
      const { header, settings, settingsButton } = workspace
      await workspace.open()

      await expect(
        header.getByRole('link', {
          name: copy.t('workspace.header.downloadCv'),
        }),
      ).toBeInViewport({ ratio: 1 })
      await expect(header.getByRole('button')).toHaveCount(1)
      for (const artifact of ARTIFACTS) {
        await settingsButton.click()
        await settings
          .getByRole('button', { name: copy.t(SHORTCUTS[artifact]) })
          .click()
        await expect(workspace.view(artifact)).toBeVisible()
        await expect(settings).toBeHidden()
        await workspace.closeSheet()
      }
    },
  )
})
