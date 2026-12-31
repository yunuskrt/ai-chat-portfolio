import { show, text } from '@e2e/support/events'
import { expect, test } from '@e2e/support/fixtures'
import { LOCALES } from '@/i18n/locales'

// The ground colour of each theme (context/theme.md)
const GROUND = {
  light: 'rgb(246, 245, 242)',
  dark: 'rgb(18, 18, 17)',
} as const

for (const appLocale of LOCALES) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${appLocale}, ${colorScheme}`, () => {
      test.use({ appLocale, colorScheme })

      test(
        'asks, opens, jumps and asks the model',
        { tag: '@both' },
        async ({ copy, model, page, workspace }) => {
          const { artifact, chipLabel, citations, reply } =
            copy.intent('projects')
          const project = copy.portfolio.projects[0]
          const role = copy.portfolio.experience[0]

          await workspace.open()
          await expect(page.locator('html')).toHaveAttribute('lang', appLocale)
          await expect(workspace.answer()).toContainText(
            copy.plain(copy.chat.intro),
          )

          await workspace.tapChip(chipLabel!)
          await workspace.idle()
          await expect(workspace.answer()).toContainText(copy.plain(reply))
          await expect(workspace.followUps).toHaveText(
            copy.followUps('projects'),
          )

          await workspace.seeMore(artifact).click()
          await expect(workspace.view(artifact)).toContainText(project.summary)
          await workspace.closeSheet()

          const lastCitation = citations.at(-1)!
          await workspace.tag(copy.tag(lastCitation)).click()
          await workspace.landedOn(artifact, lastCitation.anchor)
          await workspace.closeSheet()

          await workspace.ask(`${role.company}?`)
          await model.answer(
            show('experience', [{ artifact: 'experience', anchor: role.id }]),
            text(`**${role.company}**`),
          )
          await workspace.idle()
          await workspace.seeMore('experience').click()
          await expect(workspace.view('experience')).toContainText(
            role.highlights[0],
          )
          const [request] = await model.requests()
          expect(request.locale).toBe(appLocale)

          const ground = await page
            .locator('body')
            .evaluate((body) => getComputedStyle(body).backgroundColor)
          expect(ground).toBe(GROUND[colorScheme])
          await workspace.fitsWidth('experience')
        },
      )
    })
  }
}
