import { createCopy } from '@e2e/support/copy'
import { expect, test } from '@e2e/support/fixtures'
import { listAskNext } from '@/lib/chat/suggestions'

const COPY = createCopy('en')

test('the Summary shows who he is and derived figures', async ({
  copy,
  workspace,
}) => {
  const { t } = copy
  const { badges, certificates, profile, projects, skills } = copy.portfolio
  const summary = await workspace.openArtifact('summary')

  await expect(
    summary.getByRole('heading', { name: profile.name }),
  ).toBeVisible()
  for (const text of [profile.headline, profile.pitch, profile.bio])
    await expect(summary).toContainText(text)
  const photo = summary.locator('img')
  await expect(photo).toHaveCount(1)
  await expect(photo).not.toHaveJSProperty('naturalWidth', 0)
  await expect(
    summary.getByRole('link', { name: t('artifacts.summary.hero.downloadCv') }),
  ).toHaveAttribute('href', profile.cv)

  const counts = {
    projects: projects.length,
    skillAreas: skills.length,
    certificates: certificates.length,
    badges: badges.length,
  }
  const shown = Object.entries(counts).filter(([, count]) => count > 0)
  const about = workspace.card('summary', 'about')
  await expect(about.getByRole('definition')).toHaveText(
    shown.map(([, count]) => String(count)),
  )
  await expect(about.getByRole('term')).toHaveText(
    shown.map(([id, count]) =>
      t(`artifacts.summary.figures.${id as keyof typeof counts}`, { count }),
    ),
  )
})

test('its buttons open Projects and Contact', async ({ copy, workspace }) => {
  const buttons = {
    projects: 'artifacts.summary.hero.seeAiProjects',
    contact: 'artifacts.summary.hero.contact',
  } as const
  await workspace.openArtifact('summary')
  for (const artifact of ['projects', 'contact'] as const) {
    await workspace.tab('summary').click()
    await workspace
      .card('summary', 'hero')
      .getByRole('button', { name: copy.t(buttons[artifact]), exact: true })
      .click()
    await expect(workspace.view(artifact)).toBeVisible()
  }
})

for (const { artifact, chipLabel, reply, slot } of listAskNext(
  COPY.chat.intents,
)) {
  test(`Ask next: ${slot} asks its question`, async ({ copy, workspace }) => {
    const summary = await workspace.openArtifact('summary')
    await summary
      .getByRole('group', { name: copy.t('artifacts.summary.askNext.label') })
      .getByRole('button', { name: chipLabel, exact: true })
      .click()
    await workspace.idle()

    await expect(workspace.question()).toContainText(chipLabel!)
    await expect(workspace.answer()).toContainText(copy.plain(reply))
    await expect(workspace.view(artifact)).toBeVisible()
  })
}
