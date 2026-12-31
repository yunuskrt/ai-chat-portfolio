import { expect, test } from '@e2e/support/fixtures'

const TOGGLE_CHAT = 'ControlOrMeta+Backslash'
const TOGGLE_CANVAS = 'ControlOrMeta+Shift+Backslash'

test('the chat button hides and shows the chat', async ({
  copy,
  page,
  workspace,
}) => {
  const { canvas, chat } = workspace
  const hide = page.getByRole('button', {
    name: copy.t('workspace.view.hideChat'),
  })
  const show = page.getByRole('button', {
    name: copy.t('workspace.view.showChat'),
  })
  await workspace.open()
  await expect(canvas).toBeHidden()

  await hide.click()
  await expect(chat).toBeHidden()
  await expect(canvas).toBeVisible()
  await expect(show).toBeFocused()
  await show.click()
  await expect(chat).toBeVisible()
  await expect(canvas).toBeVisible()
  await expect(hide).toBeFocused()

  await hide.click()
  await expect(chat).toBeHidden()
  await page.reload()
  await expect(chat).toBeVisible()
  await expect(canvas).toBeHidden()
})

test('the shortcuts hide each pane and keep the focus', async ({
  copy,
  page,
  workspace,
}) => {
  const { canvas, chat, input } = workspace
  await workspace.open()
  await workspace.seeMore('summary').click()
  await expect(canvas).toBeVisible()

  await workspace.tab('summary').focus()
  await page.keyboard.press(TOGGLE_CANVAS)
  await expect(canvas).toBeHidden()
  await expect(input).toBeFocused()
  await page.keyboard.press(TOGGLE_CANVAS)
  await expect(canvas).toBeVisible()
  await expect(input).toBeFocused()

  await page.keyboard.press(TOGGLE_CHAT)
  await expect(chat).toBeHidden()
  await expect(
    page.getByRole('button', { name: copy.t('workspace.view.showChat') }),
  ).toBeFocused()
  // The canvas never hides when it is the only pane
  await page.keyboard.press(TOGGLE_CANVAS)
  await expect(canvas).toBeVisible()
  await page.keyboard.press(TOGGLE_CHAT)
  await expect(chat).toBeVisible()
  await expect(canvas).toBeVisible()
})

test('the floating composer brings the chat back', async ({
  copy,
  page,
  workspace,
}) => {
  const { canvas, chat, input } = workspace
  const { reply } = copy.intent('contact')
  const floating = canvas.getByRole('form', {
    name: copy.t('chat.floating.label'),
  })
  await workspace.open()
  await workspace.seeMore('summary').click()
  await expect(floating).toHaveCount(0)

  await page.keyboard.press(TOGGLE_CHAT)
  await expect(chat).toBeHidden()
  await floating
    .getByRole('button', { name: copy.t('chat.floating.openChat') })
    .click()
  await expect(chat).toBeVisible()
  await expect(input).toBeFocused()

  await page.keyboard.press(TOGGLE_CHAT)
  await expect(floating).toBeVisible()
  await page.keyboard.press('/')
  await expect(floating.getByRole('combobox')).toBeFocused()
  await page.keyboard.type('/contact')
  await page.keyboard.press('Enter')
  await expect(chat).toBeVisible()
  await expect(floating).toHaveCount(0)
  await expect(input).toBeFocused()
  await workspace.idle()
  await expect(workspace.question()).toContainText('/contact')
  await expect(workspace.answer()).toContainText(copy.plain(reply))
  await expect(workspace.view('contact')).toBeVisible()
})
