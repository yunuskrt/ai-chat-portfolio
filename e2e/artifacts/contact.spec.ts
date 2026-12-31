import { readFile } from 'node:fs/promises'
import type { Download, Page } from '@playwright/test'
import { createCopy } from '@e2e/support/copy'
import { expect, test } from '@e2e/support/fixtures'
import { LOCALES } from '@/i18n/locales'
import { CV_COMMAND } from '@/lib/chat/artifacts'

const digits = (value: string) => value.replace(/\D/g, '')

const expectCv = async (download: Download) => {
  const file = await readFile(await download.path())
  expect(file.subarray(0, 5).toString()).toBe('%PDF-')
  expect(file.equals(await readFile('public/cv.pdf'))).toBe(true)
}

const refuseCopies = (page: Page) =>
  page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'))
  })

test.describe('with clipboard access', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('Copy fills the clipboard and says so', async ({
    copy,
    page,
    workspace,
  }) => {
    const { t } = copy
    const contact = await workspace.openArtifact('contact')
    await contact
      .getByRole('button', { name: t('artifacts.contact.email.copyLabel') })
      .click()

    await expect(
      page
        .getByText(t('artifacts.contact.email.toast'), { exact: true })
        .first(),
    ).toBeVisible()
    await expect(contact).toContainText(t('artifacts.contact.email.copied'))
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      copy.portfolio.contact.email,
    )
  })
})

test('a refused copy points to the address', async ({
  copy,
  page,
  workspace,
}) => {
  const { t } = copy
  const { email } = copy.portfolio.contact
  await refuseCopies(page)
  const contact = await workspace.openArtifact('contact')
  await contact
    .getByRole('button', { name: t('artifacts.contact.email.copyLabel') })
    .click()

  await expect(contact.getByRole('status')).toHaveText(
    t('artifacts.contact.email.failed'),
  )
  await expect(contact.getByRole('link', { name: email })).toHaveAttribute(
    'href',
    `mailto:${email}`,
  )
})

test('the profile links show', async ({ copy, workspace }) => {
  const contact = await workspace.openArtifact('contact')
  for (const { label, url } of copy.portfolio.contact.links)
    await expect(contact.getByRole('link', { name: label })).toHaveAttribute(
      'href',
      url,
    )
})

test('the phone number is sent to no visitor', async ({ page, request }) => {
  const phone = digits(createCopy('en').portfolio.contact.phone ?? '')
  test.skip(phone === '', 'The content has no phone number')
  const sources = LOCALES.map((locale) => `/${locale}`)
  await page.goto('/en')
  const scripts = page.locator('script[src^="/_next"]')
  for (const script of await scripts.all())
    sources.push((await script.getAttribute('src'))!)

  expect(sources.length).toBeGreaterThan(LOCALES.length)
  for (const source of sources) {
    const body = await (await request.get(source)).text()
    // A boolean, so a failure never prints the number
    expect(digits(body).includes(phone), source).toBe(false)
  }
})

test('every CV button downloads the real PDF', async ({
  copy,
  page,
  workspace,
}) => {
  const contact = await workspace.openArtifact('contact')
  const ways = [
    () =>
      workspace.header
        .getByRole('link', { name: copy.t('workspace.header.downloadCv') })
        .click(),
    () =>
      contact
        .getByRole('link', { name: copy.t('artifacts.contact.cv.download') })
        .click(),
    () => workspace.ask(CV_COMMAND),
  ]
  for (const start of ways) {
    const download = page.waitForEvent('download')
    await start()
    await expectCv(await download)
  }
})
