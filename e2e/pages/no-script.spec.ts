import { expect, test } from '@e2e/support/fixtures'
import { LOCALES } from '@/i18n/locales'

for (const appLocale of LOCALES) {
  test.describe(`${appLocale} without JavaScript`, () => {
    test.use({ appLocale, javaScriptEnabled: false })

    test(
      'the whole portfolio can be read',
      { tag: '@both' },
      async ({ copy, page }) => {
        const {
          certificates,
          contact,
          education,
          experience,
          profile,
          projects,
        } = copy.portfolio
        await page.goto(`/${appLocale}`)
        const main = page.getByRole('main')
        const texts = [
          copy.t('workspace.noScript'),
          profile.pitch,
          ...projects.flatMap(({ summary, title }) => [title, summary]),
          ...experience.flatMap(({ company, highlights, role }) => [
            role,
            company,
            ...highlights,
          ]),
          ...certificates.flatMap(({ name, purpose }) => [name, purpose]),
          ...education.map(({ school }) => school),
          contact.email,
          ...contact.links.map(({ label }) => label),
        ]
        // The text a visitor sees, without the hidden parts
        const shown = await main.innerText()
        for (const text of texts) expect(shown).toContain(text)
        for (const { url } of contact.links)
          await expect(main.locator(`a[href="${url}"]`)).toBeVisible()
        await expect(
          main.getByRole('button', {
            name: copy.t('artifacts.contact.email.copyLabel'),
          }),
        ).toHaveCount(0)
      },
    )
  })
}
