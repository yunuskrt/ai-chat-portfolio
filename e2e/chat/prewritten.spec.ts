import { createCopy } from '@e2e/support/copy'
import { expect, test, WITH_MOTION } from '@e2e/support/fixtures'
import { listChips } from '@/lib/chat/suggestions'
import {
  REPLY_MAX_MS,
  stepDurations,
  WORD_INTERVAL_MS,
} from '@/lib/chat/timing'

const CHIPS = listChips(createCopy('en').chat.intents)

for (const chip of CHIPS) {
  test(`the "${chip.chipLabel}" chip gives its saved answer`, async ({
    copy,
    workspace,
  }) => {
    await workspace.open()
    await workspace.tapChip(chip.chipLabel)
    await workspace.idle()

    await expect(workspace.question()).toContainText(chip.chipLabel)
    await expect(workspace.answer()).toContainText(copy.plain(chip.reply))
    await expect(workspace.notice).toHaveCount(0)
    await expect(workspace.tags()).toHaveText(chip.citations.map(copy.tag))
    await workspace.seeMore(chip.artifact).click()
    await expect(workspace.view(chip.artifact)).toBeVisible()
  })
}

test(
  'each tag lands on its own item',
  { tag: '@both' },
  async ({ copy, workspace }) => {
    const { chipLabel, artifact, citations } = copy.intent('projects')
    await workspace.open()
    await workspace.tapChip(chipLabel!)
    await workspace.idle()

    for (const citation of citations) {
      await workspace.tag(copy.tag(citation)).click()
      await workspace.landedOn(artifact, citation.anchor)
      await workspace.closeSheet()
    }
  },
)

test.describe('with motion', () => {
  test.use(WITH_MOTION)

  test('steps run one by one, then the reply streams', async ({
    copy,
    page,
    workspace,
  }) => {
    const { t } = copy
    const { chipLabel, reply, steps } = copy.intent('projects')
    const durations = stepDurations(steps.length)
    await workspace.openStopped()
    await workspace.tapChip(chipLabel!)

    const answer = workspace.answer()
    const rows = answer.getByRole('listitem')
    await expect(rows).toHaveCount(steps.length)
    await expect(rows.first()).toContainText(t('chat.steps.running'))
    for (const [index, duration] of durations.entries()) {
      await expect(answer).toContainText(
        t('chat.steps.progress', { done: index, total: steps.length }),
      )
      await expect(rows.nth(index)).toContainText(t('chat.steps.running'))
      await page.clock.runFor(duration)
      await expect(rows.nth(index)).toContainText(t('chat.steps.done'))
      await expect(rows.nth(index)).toContainText(`${duration}ms`)
    }

    const words = copy.plain(reply).split(' ')
    await page.clock.runFor(WORD_INTERVAL_MS * 2)
    await expect(answer).toContainText(words.slice(0, 3).join(' '))
    await expect(answer).not.toContainText(copy.plain(reply))
    await page.clock.runFor(REPLY_MAX_MS)
    await expect(answer).toContainText(copy.plain(reply))

    const seconds = durations.reduce((sum, ms) => sum + ms, 0) / 1000
    const summary = answer.getByRole('button', {
      name: t('chat.steps.used', {
        count: steps.length,
        seconds: seconds.toFixed(1),
      }),
    })
    await expect(summary).toHaveAttribute('aria-expanded', 'false')
    await summary.click()
    await expect(summary).toHaveAttribute('aria-expanded', 'true')
    await expect(rows.first()).toBeVisible()
  })
})

test(
  'follow-up chips lead on and skip what was answered',
  {
    tag: '@both',
  },
  async ({ copy, workspace }) => {
    const first = copy.intent('projects')
    const [next] = first.followUps
    await workspace.open()
    await workspace.tapChip(first.chipLabel!)
    await expect(workspace.followUps).toHaveText(copy.followUps(first.id))

    await workspace.followUps.first().click()
    await workspace.idle()
    await expect(workspace.question()).toContainText(next.question)
    await expect(workspace.answer()).toContainText(
      copy.plain(copy.intent(next.intent).reply),
    )
    await expect(workspace.followUps).toHaveText(
      copy.followUps(next.intent, [first.id]),
    )

    await workspace.ask('/nope')
    await expect(workspace.answer()).toContainText(
      copy.plain(copy.chat.fallback),
    )
    await expect(workspace.followUps).toHaveCount(0)
  },
)
