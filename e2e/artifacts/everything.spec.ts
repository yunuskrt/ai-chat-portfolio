import { expect, test } from '@e2e/support/fixtures'

// The order in context/theme.md § Show everything
const SECTIONS = [
  'summary',
  'skills',
  'projects',
  'experience',
  'credentials',
  'contact',
] as const

test(
  'every section shows in order and each link jumps to its own',
  { tag: '@both' },
  async ({ copy, workspace }) => {
    const { t } = copy
    const view = await workspace.openArtifact('everything')
    const nav = view.getByRole('navigation', {
      name: t('artifacts.everything.onThisPage'),
    })
    await expect(nav.getByRole('link')).toHaveText(
      SECTIONS.map((section) => t(`artifacts.everything.nav.${section}`)),
    )
    const order = await nav.evaluate((element) =>
      Array.from(element.parentElement!.children)
        .slice(1)
        .map((section) => (section as HTMLElement).dataset.anchor),
    )
    expect(order).toEqual([...SECTIONS])

    for (const section of SECTIONS) {
      await nav
        .getByRole('link', {
          name: t(`artifacts.everything.nav.${section}`),
          exact: true,
        })
        .click()
      await workspace.landedOn('everything', section)
    }
  },
)
