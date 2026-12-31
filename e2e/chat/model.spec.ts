import { show, step, STEP_DONE, text } from '@e2e/support/events'
import { expect, test, WITH_MOTION } from '@e2e/support/fixtures'
import type { Citation } from '@/lib/agent/protocol'

const LINEUP: Citation = { artifact: 'projects', anchor: 'lineup' }

test(
  'a model answer arrives live',
  { tag: '@both' },
  async ({ copy, isMobile, model, page, workspace }) => {
    const { t } = copy
    await workspace.open()
    // Opens the canvas, so the generating tab can be seen
    if (!isMobile) await workspace.seeMore('summary').click()
    await workspace.ask('Which project uses React Native?')

    const answer = workspace.answer()
    await model.send(step('read', 'projects.json'))
    await expect(answer).toContainText(t('chat.steps.working'))
    const rows = answer.getByRole('listitem')
    await expect(rows).toHaveCount(1)
    await expect(rows.first()).toContainText(t('chat.steps.running'))
    await model.send(STEP_DONE)
    await expect(rows.first()).toContainText(t('chat.steps.done'))

    await model.send(step('render', 'projects.tsx'), show('projects', [LINEUP]))
    const generating = page.getByRole('tab', {
      name: t('workspace.canvas.generating'),
    })
    if (!isMobile) await expect(generating).toBeVisible()
    await model.send(STEP_DONE, text('That is **Lineup**, '))
    await expect(answer).toContainText('That is Lineup,')
    await expect(workspace.seeMore('projects')).toHaveCount(0)
    await model.answer(text('built with `Expo`.'))
    await workspace.idle()

    await expect(answer).toContainText('That is Lineup, built with Expo.')
    await expect(answer.locator('strong')).toHaveText('Lineup')
    await expect(answer.locator('code')).toHaveText('Expo')
    await expect(workspace.notice).toHaveCount(0)
    await expect(generating).toHaveCount(0)
    if (isMobile) await workspace.seeMore('projects').click()
    await expect(workspace.view('projects')).toBeVisible()
  },
)

test('the request holds the language and the earlier turns', async ({
  copy,
  model,
  workspace,
}) => {
  const { chipLabel, reply } = copy.intent('projects')
  await workspace.open()
  await workspace.tapChip(chipLabel!)
  await workspace.idle()
  await workspace.ask('/help')
  await workspace.idle()
  await workspace.ask('/nope')
  await workspace.idle()
  await workspace.ask('Which one is the newest?')
  await model.answer(text('Dev Vault.'))
  await workspace.idle()

  expect(await model.requests()).toEqual([
    {
      locale: 'en',
      messages: [
        { role: 'user', content: chipLabel },
        { role: 'assistant', content: reply },
        { role: 'user', content: 'Which one is the newest?' },
      ],
    },
  ])
})

test(
  'a topic answer has tags from several views',
  { tag: '@both' },
  async ({ copy, model, workspace }) => {
    const { portfolio } = copy
    const citations: Citation[] = [
      { artifact: 'projects', anchor: portfolio.projects[0].id },
      { artifact: 'experience', anchor: portfolio.experience[0].id },
      { artifact: 'credentials', anchor: portfolio.certificates[0].id },
    ]
    await workspace.open()
    await workspace.ask('What do you know about AI engineering?')
    await model.answer(show('projects', citations), text('Quite a lot.'))
    await workspace.idle()

    await expect(workspace.tags()).toHaveText(citations.map(copy.tag))
    for (const citation of citations) {
      await workspace.tag(copy.tag(citation)).click()
      await expect(workspace.view(citation.artifact)).toBeVisible()
      await workspace.landedOn(citation.artifact, citation.anchor)
      await workspace.closeSheet()
    }
  },
)

test(
  'See more opens at the item that was asked about',
  {
    tag: '@both',
  },
  async ({ model, workspace }) => {
    await workspace.open()
    await workspace.ask('Tell me about Lineup')
    await model.answer(
      show('projects', [LINEUP], LINEUP.anchor),
      text('Lineup is a football app.'),
    )
    await workspace.idle()

    await expect(workspace.view('projects')).toHaveCount(0)
    await workspace.seeMore('projects').click()
    await workspace.landedOn('projects', LINEUP.anchor)
  },
)

test.describe('with motion', () => {
  test.use(WITH_MOTION)

  test('an open canvas lands on the item and rings it', async ({
    model,
    page,
    workspace,
  }) => {
    await workspace.open()
    await workspace.seeMore('summary').click()
    await workspace.ask('Tell me about Lineup')
    await model.asked()
    // The ring fades after a moment, so it is recorded, not looked for
    const ringed = page.evaluate(
      () =>
        new Promise<string | null>((resolve) => {
          const observer = new MutationObserver(([change]) =>
            resolve((change.target as HTMLElement).dataset.anchor ?? null),
          )
          observer.observe(document.body, {
            subtree: true,
            attributeFilter: ['data-cited'],
          })
        }),
    )
    await model.answer(
      show('projects', [LINEUP], LINEUP.anchor),
      text('Lineup is a football app.'),
    )

    expect(await ringed).toBe(LINEUP.anchor)
    await workspace.landedOn('projects', LINEUP.anchor)
  })
})

test('a short fact is just the reply', async ({ model, workspace }) => {
  await workspace.open()
  await workspace.ask('Where are you based?')
  await model.answer(text('In Türkiye.'))
  await workspace.idle()

  const answer = workspace.answer()
  await expect(answer).toContainText('In Türkiye.')
  await expect(answer.getByRole('button')).toHaveCount(0)
  await expect(workspace.followUps).toHaveCount(0)
})

test(
  'the composer is locked during an answer',
  { tag: '@both' },
  async ({ copy, model, page, workspace }) => {
    const { chips, commandsButton, input, menu, send } = workspace
    await workspace.open()
    await workspace.ask('Tell me about Lineup')
    await model.asked()

    await expect(input).not.toBeEditable()
    await expect(input).toHaveAttribute(
      'placeholder',
      copy.t('chat.composer.busy'),
    )
    for (const control of [send, commandsButton, ...(await chips.all())]) {
      await expect(control).toBeDisabled()
    }
    await page.keyboard.press('/')
    await expect(menu).toBeHidden()
    await chips.first().click({ force: true })
    await expect(workspace.questions()).toHaveCount(1)

    await model.answer(text('Lineup is a football app.'))
    await workspace.idle()
    for (const control of [send, commandsButton, ...(await chips.all())]) {
      await expect(control).toBeEnabled()
    }
    await workspace.tapChip(copy.intent('projects').chipLabel!)
    await expect(workspace.questions()).toHaveCount(2)
  },
)

test('typed and received HTML is shown as text', async ({
  model,
  page,
  workspace,
}) => {
  const html = '<img src="x" onerror="document.title=\'hacked\'">'
  await workspace.open()
  const title = await page.title()
  const images = await workspace.messages.locator('img').count()
  await workspace.ask(html)
  await model.answer(text(html))
  await workspace.idle()

  await expect(workspace.question()).toContainText(html)
  await expect(workspace.answer()).toContainText(html)
  // Only the avatar of the new answer is added
  await expect(workspace.messages.locator('img')).toHaveCount(images + 1)
  await expect(page).toHaveTitle(title)
})

test('screen readers hear the finished reply once', async ({
  model,
  page,
  workspace,
}) => {
  await workspace.open()
  await workspace.messages
    .locator('[aria-live="polite"]')
    .evaluate((region) => {
      const heard: string[] = []
      Object.assign(window, { heard })
      new MutationObserver(() => heard.push(region.textContent ?? '')).observe(
        region,
        { childList: true, subtree: true, characterData: true },
      )
    })
  const heard = () =>
    page.evaluate(() => (window as unknown as { heard: string[] }).heard)

  await workspace.ask('Tell me about Lineup')
  await model.send(text('Lineup is '))
  await expect(workspace.answer()).toContainText('Lineup is')
  await model.send(text('a **football** '))
  await expect(workspace.answer()).toContainText('a football')
  expect(await heard()).toEqual([])

  await model.answer(text('app.'))
  await workspace.idle()
  expect(await heard()).toEqual(['Lineup is a football app.'])
})
