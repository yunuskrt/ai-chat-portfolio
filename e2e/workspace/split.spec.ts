import type { Locator } from '@playwright/test'
import { expect, test } from '@e2e/support/fixtures'
import type { Workspace } from '@e2e/support/workspace'

const ROW_PX = 1280
const CHAT_MIN_PX = 340
const CANVAS_MIN_PX = 420
const DEFAULT_PERCENT = 40
const DRAG_MOVES = 4
// Clearly past a limit, but not yet at the next one
const PAST_PX = 60

const dividerOf = ({ copy, page }: Workspace) =>
  page.getByRole('separator', { name: copy.t('workspace.split.resize') })

const openBoth = async (workspace: Workspace) => {
  await workspace.open()
  await workspace.seeMore('summary').click()
  await expect(workspace.canvas).toBeVisible()
  return dividerOf(workspace)
}

const widthOf = async (pane: Locator) =>
  Math.round((await pane.boundingBox())?.width ?? 0)

const toBeWide = (pane: Locator, width: number) =>
  expect.poll(() => widthOf(pane)).toBe(width)

test('dragging resizes, stops at each minimum and snaps closed', async ({
  copy,
  page,
  workspace,
}) => {
  const { canvas, chat } = workspace
  const divider = await openBoth(workspace)
  const value = (text: string) =>
    expect(divider).toHaveAttribute('aria-valuetext', text)
  const drag = async (toX: number) => {
    const box = (await divider.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(toX, box.y + box.height / 2, { steps: DRAG_MOVES })
    await page.mouse.up()
  }
  await value(copy.t('workspace.split.value', { percent: DEFAULT_PERCENT }))
  await toBeWide(chat, (ROW_PX * DEFAULT_PERCENT) / 100)

  await drag(ROW_PX / 2)
  await toBeWide(chat, ROW_PX / 2)
  await value(copy.t('workspace.split.value', { percent: 50 }))

  await drag(CHAT_MIN_PX - PAST_PX)
  await toBeWide(chat, CHAT_MIN_PX)
  await drag(CHAT_MIN_PX / 2 - PAST_PX)
  await expect(chat).toBeHidden()
  await value(copy.t('workspace.split.chatHidden'))
  await drag(ROW_PX / 2)
  await toBeWide(chat, ROW_PX / 2)

  await drag(ROW_PX - CANVAS_MIN_PX + PAST_PX)
  await toBeWide(canvas, CANVAS_MIN_PX)
  await drag(ROW_PX - CANVAS_MIN_PX / 2 + PAST_PX)
  await expect(canvas).toBeHidden()
  await value(copy.t('workspace.split.canvasHidden'))
  await drag(ROW_PX / 2)
  await toBeWide(canvas, ROW_PX / 2)

  await divider.dblclick()
  await toBeWide(chat, (ROW_PX * DEFAULT_PERCENT) / 100)
})

test('the keyboard resizes, hides and resets the panes', async ({
  copy,
  page,
  workspace,
}) => {
  const { canvas, chat } = workspace
  const divider = await openBoth(workspace)
  const now = (percent: number) =>
    expect(divider).toHaveAttribute('aria-valuenow', String(percent))
  await divider.focus()

  await page.keyboard.press('ArrowRight')
  await now(42)
  await page.keyboard.press('Shift+ArrowLeft')
  await now(32)

  await page.keyboard.press('Home')
  await toBeWide(chat, CHAT_MIN_PX)
  await page.keyboard.press('ArrowLeft')
  await expect(chat).toBeHidden()
  await expect(divider).toHaveAttribute(
    'aria-valuetext',
    copy.t('workspace.split.chatHidden'),
  )
  await page.keyboard.press('ArrowRight')
  await toBeWide(chat, CHAT_MIN_PX)

  await page.keyboard.press('End')
  await toBeWide(canvas, CANVAS_MIN_PX)
  await page.keyboard.press('ArrowRight')
  await expect(canvas).toBeHidden()
  await page.keyboard.press('Enter')
  await now(DEFAULT_PERCENT)
  await expect(canvas).toBeVisible()
})

test('an explicit open or "/" brings a hidden pane back', async ({
  page,
  workspace,
}) => {
  const { canvas, chat, input } = workspace
  const divider = await openBoth(workspace)
  await divider.press('End')
  await divider.press('ArrowRight')
  await expect(canvas).toBeHidden()
  await workspace.ask('/projects')
  await workspace.idle()
  await expect(canvas).toBeHidden()
  await workspace.seeMore('projects').click()
  await expect(workspace.view('projects')).toBeVisible()

  await divider.press('Home')
  await divider.press('ArrowLeft')
  await expect(chat).toBeHidden()
  await expect(input).toBeHidden()
  await page.keyboard.press('/')
  await expect(
    canvas.getByRole('combobox', {
      name: workspace.copy.t('chat.floating.label'),
    }),
  ).toBeFocused()
})

test.describe('at 700px', () => {
  test.use({ viewport: { width: 700, height: 800 } })

  test('there is no divider and no chat button', async ({
    copy,
    page,
    workspace,
  }) => {
    await workspace.open()
    await expect(dividerOf(workspace)).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: copy.t('workspace.view.hideChat') }),
    ).toHaveCount(0)
  })
})
