import { expect, test } from '@e2e/support/fixtures'
import { listChips } from '@/lib/chat/suggestions'

test(
  'starts with the intro alone',
  { tag: '@both' },
  async ({ copy, workspace }) => {
    const { t, chat, portfolio } = copy
    await workspace.open()

    await expect(workspace.answers()).toHaveCount(1)
    await expect(workspace.answer()).toContainText(copy.plain(chat.intro))
    await expect(workspace.seeMore('summary')).toBeVisible()
    await expect(workspace.tags()).toHaveCount(0)
    await expect(workspace.followUps).toHaveCount(0)
    await expect(
      workspace.page.getByText(t('chat.composer.aiNote')),
    ).toBeVisible()

    await expect(workspace.chips).toHaveText(
      listChips(chat.intents).map(({ chipLabel }) => chipLabel),
    )
    await expect(
      workspace.chips.filter({ hasText: t('chat.anchors.badges') }),
    ).toHaveCount(portfolio.badges.length > 0 ? 1 : 0)

    await expect(workspace.tabs()).toHaveCount(0)
    await expect(workspace.sheet()).toHaveCount(0)
    await expect(
      workspace.page.getByRole('region', { name: t('workspace.panes.canvas') }),
    ).toBeHidden()
  },
)
