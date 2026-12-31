import { expect, test } from '@e2e/support/fixtures'

test('certificates, schools and languages show', async ({
  copy,
  workspace,
}) => {
  const { t } = copy
  const { certificates, education, profile } = copy.portfolio
  const view = await workspace.openArtifact('credentials')
  await expect(workspace.canvas.getByRole('heading', { level: 2 })).toHaveText(
    t('workspace.artifacts.credentials'),
  )

  const section = workspace.card('credentials', 'certificates')
  const newestFirst = [...certificates].sort((a, b) =>
    b.date.localeCompare(a.date),
  )
  await expect(section.getByRole('heading', { level: 4 })).toHaveText(
    newestFirst.map(({ name }) => name),
  )
  for (const item of certificates) {
    const card = workspace.card('credentials', item.id)
    for (const text of [item.issuer, item.purpose, ...item.skills])
      await expect(card).toContainText(text)
    const image = card.getByRole('img', {
      name: t('artifacts.credentials.certificates.image', { name: item.name }),
    })
    await image.scrollIntoViewIfNeeded()
    await expect(image).not.toHaveJSProperty('naturalWidth', 0)

    const links = {
      'artifacts.credentials.viewPdf': item.pdf,
      'artifacts.credentials.verify': item.verifyUrl,
    } as const
    for (const key of Object.keys(links) as (keyof typeof links)[]) {
      const link = card.getByRole('link', { name: t(key) })
      await expect(link).toHaveCount(links[key] ? 1 : 0)
      if (links[key]) await expect(link).toHaveAttribute('href', links[key])
    }
  }

  for (const { degree, school } of education) {
    const row = view.getByRole('listitem').filter({ hasText: school })
    await expect(row.filter({ hasText: degree })).toHaveCount(1)
  }
  for (const { level, name } of profile.spokenLanguages)
    await expect(workspace.card('credentials', 'languages')).toContainText(
      `${name}${level}`,
    )
})

test(
  'a click opens the large image and three ways close it',
  { tag: '@both' },
  async ({ copy, isMobile, page, workspace }) => {
    const { t } = copy
    const { id, name } = copy.portfolio.certificates[0]
    await workspace.openArtifact('credentials')
    const opener = workspace.card('credentials', id).getByRole('button', {
      name: t('artifacts.credentials.preview.open', { name }),
    })
    const preview = page.getByRole('dialog', { name, exact: true })
    const closers = {
      close: () =>
        preview
          .getByRole('button', {
            name: t('artifacts.credentials.preview.close'),
          })
          .click(),
      escape: () => page.keyboard.press('Escape'),
      scrim: () => page.mouse.click(5, 5),
    }

    for (const [way, closeBy] of Object.entries(closers)) {
      await opener.click()
      const image = preview.getByRole('img')
      await expect(image, way).toBeVisible()
      await expect(image).not.toHaveJSProperty('naturalWidth', 0)
      const isOnTop = await image.evaluate((element) => {
        const { height, left, top, width } = element.getBoundingClientRect()
        const middle = document.elementFromPoint(
          left + width / 2,
          top + height / 2,
        )
        return middle === element
      })
      expect(isOnTop, way).toBe(true)
      await closeBy()
      await expect(preview, way).toBeHidden()
      if (isMobile) await expect(workspace.view('credentials')).toBeVisible()
      await expect(opener, way).toBeFocused()
    }
  },
)
