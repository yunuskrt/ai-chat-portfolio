import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@e2e/support/fixtures'

test('every file of the site can be loaded', async ({
  page,
  request,
  workspace,
}) => {
  const files = await readdir('public', {
    recursive: true,
    withFileTypes: true,
  })
  const addresses = new Set(
    files
      .filter((file) => file.isFile() && !file.name.startsWith('.'))
      .map(
        (file) =>
          `/${join(file.parentPath, file.name).split('/').slice(1).join('/')}`,
      ),
  )
  const view = await workspace.openArtifact('everything')
  const used = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('img[src], a[href^="/"], link[rel*="icon"]'),
    ).map(
      (element) => element.getAttribute('src') ?? element.getAttribute('href')!,
    ),
  )
  await expect(view).toBeVisible()
  for (const address of used) addresses.add(address)

  expect(addresses).toContain('/cv.pdf')
  for (const address of addresses) {
    const response = await request.get(address)
    expect(response.status(), address).toBe(200)
    expect((await response.body()).length, address).toBeGreaterThan(0)
  }
})

test('external links open safely in a new tab', async ({
  copy,
  workspace,
}, testInfo) => {
  const { certificates, contact, projects } = copy.portfolio
  const view = await workspace.openArtifact('everything')
  const links = await view.locator('a[href^="http"]').evaluateAll((anchors) =>
    (anchors as HTMLAnchorElement[]).map(({ rel, target }, index) => ({
      url: anchors[index].getAttribute('href')!,
      rel,
      target,
    })),
  )
  const expected = [
    ...projects.flatMap((project) => project.links.map(({ url }) => url)),
    ...certificates.flatMap(({ verifyUrl }) => verifyUrl ?? []),
    ...contact.links.map(({ url }) => url),
  ]

  expect(links.map(({ url }) => url).sort()).toEqual(expected.sort())
  for (const { rel, target, url } of links) {
    expect(new URL(url).protocol, url).toBe('https:')
    expect(target, url).toBe('_blank')
    expect(rel, url).toBe('noopener noreferrer')
  }
  // Checked by hand in Phase 33: other sites block automated visits
  await testInfo.attach('external-links.txt', { body: expected.join('\n') })
})
