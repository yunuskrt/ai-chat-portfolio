import { expect, test } from '@e2e/support/fixtures'

test('skills show by area with AI marked primary', async ({
  copy,
  workspace,
}) => {
  const { skills } = copy.portfolio
  await workspace.openArtifact('experience')
  const card = workspace.card('experience', 'skills')
  const areas = card.getByRole('term')
  await expect(areas).toHaveCount(skills.length)

  const primary = skills.find((group) => group.primary)!
  const badge = copy.t('artifacts.skills.primary')
  await expect(areas.first()).toHaveText(`${primary.area}${badge}`)
  await expect(card.getByText(badge, { exact: true })).toHaveCount(1)
  for (const { items } of skills)
    for (const item of items)
      await expect(card.getByText(item, { exact: true })).toBeVisible()
})

test('every role shows, newest first, with "Now" on the current one', async ({
  copy,
  workspace,
}) => {
  const { experience } = copy.portfolio
  await workspace.openArtifact('experience')
  const work = workspace.card('experience', 'experience')
  const newestFirst = [...experience].sort((a, b) =>
    b.start.localeCompare(a.start),
  )
  await expect(work.getByRole('heading', { level: 4 })).toHaveText(
    newestFirst.map(({ role }) => role),
  )

  for (const { company, end, highlights, id, tags } of experience) {
    const item = workspace.card('experience', id)
    for (const text of [company, ...highlights, ...tags])
      await expect(item).toContainText(text)
    await expect(
      item.getByText(copy.t('artifacts.experience.work.now'), { exact: true }),
    ).toHaveCount(end === null ? 1 : 0)
  }
})
