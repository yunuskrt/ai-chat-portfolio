import { expect, test } from '@e2e/support/fixtures'

test(
  'every project shows, featured first, with its links',
  { tag: '@both' },
  async ({ copy, workspace }) => {
    const { projects } = copy.portfolio
    const view = await workspace.openArtifact('projects')
    const titles = await view
      .getByRole('article')
      .getByRole('heading')
      .allTextContents()
    const featured = projects.filter((project) => project.featured)

    expect([...titles].sort()).toEqual(projects.map((p) => p.title).sort())
    expect(titles.slice(0, featured.length).sort()).toEqual(
      featured.map((project) => project.title).sort(),
    )
    expect(titles[0]).toBe(featured.find((project) => project.ai)?.title)

    for (const { id, links, stack, summary } of projects) {
      const card = workspace.card('projects', id)
      await expect(card).toContainText(summary)
      for (const item of stack) await expect(card).toContainText(item)
      const anchors = card.getByRole('link')
      await expect(anchors).toHaveCount(links.length)
      for (const [index, { label, url }] of links.entries()) {
        await expect(anchors.nth(index)).toContainText(label)
        await expect(anchors.nth(index)).toHaveAttribute('href', url)
      }
    }
  },
)

test(
  'each case study opens and closes',
  { tag: '@both' },
  async ({ copy, workspace }) => {
    await workspace.openArtifact('projects')
    for (const { caseStudy, id, overview } of copy.portfolio.projects) {
      const card = workspace.card('projects', id)
      const toggle = card.getByText(
        copy.t('artifacts.projects.caseStudy.toggle'),
      )
      const texts = [overview, ...Object.values(caseStudy ?? {})].filter(
        Boolean,
      )
      await expect(toggle).toHaveCount(texts.length > 0 ? 1 : 0)
      if (texts.length === 0) continue

      const rows = card.getByRole('definition')
      await expect(rows).toHaveCount(0)
      await toggle.click()
      await expect(rows).toHaveText(texts as string[])
      await toggle.click()
      await expect(rows).toHaveCount(0)
    }
  },
)
