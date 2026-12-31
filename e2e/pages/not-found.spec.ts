import { expect, test } from '@e2e/support/fixtures'
import { LOCALES } from '@/i18n/locales'

for (const appLocale of LOCALES) {
  test.describe(`/${appLocale}/missing`, () => {
    test.use({ appLocale, missingPath: `/${appLocale}/missing` })

    test(
      'says so in its language and leads back',
      { tag: '@both' },
      async ({ copy, page, workspace }) => {
        const { t } = copy
        const response = await page.goto(`/${appLocale}/missing`)

        expect(response?.status()).toBe(404)
        await expect(page.locator('html')).toHaveAttribute('lang', appLocale)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(
          t('system.notFound.title'),
        )
        await expect(page.getByRole('main')).toContainText(
          t('system.notFound.text'),
        )
        await expect(
          page.getByRole('link', { name: t('workspace.header.downloadCv') }),
        ).toHaveAttribute('href', copy.portfolio.profile.cv)

        await page
          .getByRole('link', { name: t('system.notFound.back') })
          .click()
        await expect(page).toHaveURL(new RegExp(`/${appLocale}$`))
        await workspace.ready()
        await expect(workspace.answer()).toContainText(
          copy.plain(copy.chat.intro),
        )
      },
    )
  })
}
