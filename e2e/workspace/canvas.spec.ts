import { expect, test, WITH_MOTION } from '@e2e/support/fixtures'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

// Longer than any prewritten answer
const ANSWER_MS = 10_000

test('tabs open, switch and close', async ({ copy, workspace }) => {
  const { canvas } = workspace
  const close = (artifact: ArtifactId) =>
    canvas
      .getByRole('button', {
        name: copy.t('workspace.canvas.close', {
          file: ARTIFACT_FILES[artifact],
        }),
      })
      .click()
  const isActive = async (artifact: ArtifactId) => {
    await expect(workspace.tab(artifact)).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(workspace.view(artifact)).toBeVisible()
  }
  await workspace.open()
  await workspace.seeMore('summary').click()
  for (const command of ['/projects', '/contact']) {
    await workspace.ask(command)
    await workspace.idle()
  }
  await expect(workspace.tabs()).toHaveText([
    'summary.tsx',
    'projects.tsx',
    'contact.tsx',
  ])
  await isActive('contact')

  await workspace.tab('summary').click()
  await isActive('summary')
  await workspace.seeMore('contact').click()
  await isActive('contact')
  await expect(workspace.tabs()).toHaveCount(3)

  await workspace.tab('summary').click()
  await close('summary')
  await isActive('contact')
  await expect(workspace.tab('contact')).toBeFocused()
  await close('projects')
  await isActive('contact')
  await close('contact')

  await expect(workspace.tabs()).toHaveCount(0)
  await expect(
    canvas.getByRole('heading', {
      name: copy.t('workspace.canvas.empty.title'),
    }),
  ).toBeVisible()
  const files = canvas.getByRole('button', { name: '.tsx' })
  await expect(files).toHaveText(['summary.tsx', 'projects.tsx', 'contact.tsx'])
  await expect(files.first()).toBeFocused()
  await files.nth(1).click()
  await isActive('projects')
  await expect(workspace.tabs()).toHaveCount(1)
})

test('the arrow keys switch tabs and keep the active one in view', async ({
  page,
  workspace,
}) => {
  const commands = ['/projects', '/experience', '/certs', '/contact', '/all']
  await workspace.openArtifact('summary')
  for (const command of commands) {
    await workspace.ask(command)
    await workspace.idle()
  }
  await expect(workspace.tabs()).toHaveCount(commands.length + 1)
  // The tabs are wider than the canvas, so the strip has to scroll
  await expect(workspace.tab('everything')).toBeInViewport({ ratio: 1 })
  await expect(workspace.tab('summary')).not.toBeInViewport()

  await workspace.tab('everything').press('ArrowRight')
  await expect(workspace.tab('summary')).toBeFocused()
  await expect(workspace.view('summary')).toBeVisible()
  await expect(workspace.tab('summary')).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('ArrowLeft')
  await expect(workspace.view('everything')).toBeVisible()
})

test.describe('with motion', () => {
  test.use(WITH_MOTION)

  test('a skeleton holds the place of the next view', async ({
    copy,
    page,
    workspace,
  }) => {
    const { t } = copy
    const { canvas } = workspace
    await workspace.openStopped()
    await workspace.seeMore('summary').click()
    await workspace.tapChip(copy.intent('projects').chipLabel!)

    const generating = canvas.getByRole('tab', {
      name: t('workspace.canvas.generating'),
    })
    await expect(generating).toHaveAttribute('aria-selected', 'true')
    await expect(workspace.tabs()).toHaveCount(2)
    await expect(
      canvas.getByRole('heading', {
        name: t('workspace.canvas.building', { file: ARTIFACT_FILES.projects }),
      }),
    ).toBeVisible()
    const panel = canvas.getByRole('tabpanel')
    await expect(panel).toHaveAttribute('aria-busy', 'true')
    await expect(panel).toHaveText('')

    await page.clock.runFor(ANSWER_MS)
    await workspace.idle()
    await expect(generating).toHaveCount(0)
    await expect(workspace.tabs()).toHaveText(['summary.tsx', 'projects.tsx'])
    await expect(workspace.view('projects')).toContainText(
      copy.portfolio.projects[0].summary,
    )
  })
})

for (const artifact of ['projects', 'everything'] as const) {
  test(
    `the address /en#${artifact} opens that view`,
    { tag: '@both' },
    async ({ copy, workspace }) => {
      const view = await workspace.openArtifact(artifact)
      await expect(view).toContainText(copy.portfolio.projects[0].summary)
    },
  )
}
