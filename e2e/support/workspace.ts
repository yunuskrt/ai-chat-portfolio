import { expect, type Locator, type Page } from '@playwright/test'
import type { Copy } from '@e2e/support/copy'
import { CHAT_SLOT_ID } from '@/components/workspace/SplitLayout'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { Locale } from '@/i18n/locales'
import type { ArtifactId } from '@/lib/content/schemas'
import type { ThemePreference } from '@/lib/theme/preference'

// Room the app keeps above a card it jumps to, and a pixel of rounding
const LANDING_GAP_PX = 17

// The clock can only be stopped at a moment that is still to come
const CLOCK_JUMP_MS = 60_000

const expectNoOverflow = async (part: string, locator: Locator) => {
  const overflow = await locator.evaluate(
    (element) => element.scrollWidth - element.clientWidth,
  )
  expect(overflow, `${part} scrolls sideways`).toBeLessThanOrEqual(0)
}

// The page as a visitor uses it; controls are found by role and label
export class Workspace {
  readonly messages: Locator
  readonly input: Locator
  readonly send: Locator
  readonly commandsButton: Locator
  readonly chips: Locator
  readonly followUps: Locator
  readonly menu: Locator
  readonly notice: Locator
  readonly chat: Locator
  readonly canvas: Locator
  readonly header: Locator
  readonly settingsButton: Locator
  readonly settings: Locator

  constructor(
    readonly page: Page,
    readonly copy: Copy,
    readonly isMobile: boolean,
  ) {
    const { t } = copy
    const chat = page.getByRole('region', {
      name: t('workspace.panes.chat'),
      exact: true,
    })
    this.chat = chat
    this.canvas = page.getByRole('region', {
      name: t('workspace.panes.canvas'),
      exact: true,
    })
    this.header = page.getByRole('banner')
    this.settingsButton = page.getByRole('button', {
      name: t('workspace.settings'),
      exact: true,
    })
    this.settings = page.getByRole('dialog', { name: t('workspace.settings') })
    this.messages = chat.getByRole('region', {
      name: t('workspace.panes.messages'),
    })
    this.input = chat.getByRole('combobox', { name: t('chat.composer.label') })
    this.send = chat.getByRole('button', { name: t('chat.composer.send') })
    this.commandsButton = chat.getByRole('button', {
      name: t('chat.composer.commands'),
    })
    // The composer's row comes last; a fallback answer has its own row
    this.chips = chat
      .getByRole('group', { name: t('chat.chips.label') })
      .last()
      .getByRole('button')
    this.followUps = this.messages
      .getByRole('group', { name: t('chat.followUps.label') })
      .getByRole('button')
    this.menu = page.getByRole('listbox', { name: t('chat.slash.title') })
    this.notice = this.messages.getByText(t('chat.message.fallbackNotice'), {
      exact: true,
    })
  }

  open = async (path = '') => {
    await this.page.goto(`/${this.copy.locale}${path}`)
    await this.ready()
  }

  // An artifact's own address opens it on every device
  openArtifact = async (artifact: ArtifactId) => {
    await this.open(`#${artifact}`)
    await expect(this.view(artifact)).toBeVisible()
    return this.view(artifact)
  }

  // Time stands still, so a test can stop inside a running answer
  openStopped = async () => {
    await this.page.clock.install()
    await this.open()
    await this.page.clock.pauseAt(Date.now() + CLOCK_JUMP_MS)
  }

  // A click before React has loaded is lost; a sheet may cover the input
  ready = () => {
    const input = this.page.locator(`#${CHAT_SLOT_ID} input:visible`)
    return expect
      .poll(() =>
        input.evaluate((element) =>
          Object.keys(element).some((key) => key.startsWith('__reactProps')),
        ),
      )
      .toBe(true)
  }

  // Every answer starts with the speaker's name for screen readers
  answers = () =>
    this.messages
      .getByText(`${this.copy.portfolio.profile.name}:`, { exact: true })
      .locator('..')

  answer = () => this.answers().last()

  questions = () =>
    this.messages
      .getByText(`${this.copy.t('chat.message.you')}:`, { exact: true })
      .locator('..')

  question = () => this.questions().last()

  ask = async (question: string) => {
    await this.input.fill(question)
    await this.input.press('Enter')
  }

  private button = (name: string) =>
    this.page.getByRole('button', { name, exact: true })

  tapChip = (label: string) => this.chips.and(this.button(label)).click()

  // Free again: the answer has finished
  idle = async () => {
    await expect(this.input).toBeEditable()
    await expect(this.send).toBeEnabled()
  }

  seeMore = (artifact: ArtifactId) =>
    this.answer().getByRole('button', {
      name: this.copy.seeMore(artifact),
      exact: true,
    })

  tags = () =>
    this.answer()
      .getByRole('list', { name: this.copy.t('chat.message.sources') })
      .getByRole('button')

  tag = (label: string) => this.tags().and(this.button(label))

  tab = (artifact: ArtifactId) =>
    this.page.getByRole('tab', { name: ARTIFACT_FILES[artifact] })

  tabs = () => this.page.getByRole('tab')

  sheet = () => this.page.getByRole('dialog')

  theme = (preference: ThemePreference) =>
    this.settings.getByRole('button', {
      name: this.copy.t(`workspace.theme.${preference}`),
    })

  chooseLanguage = async (locale: Locale) => {
    await this.settingsButton.click()
    await this.settings
      .getByRole('combobox', { name: this.copy.t('workspace.language.label') })
      .click()
    await this.page
      .getByRole('option', {
        name: this.copy.t(`workspace.language.names.${locale}`),
      })
      .click()
    await expect(this.page).toHaveURL(new RegExp(`/${locale}$`))
  }

  // Where an artifact shows: a canvas tab, or the sheet on mobile
  view = (artifact: ArtifactId) =>
    this.isMobile
      ? this.sheet().filter({
          has: this.page.getByText(ARTIFACT_FILES[artifact], { exact: true }),
        })
      : this.page.getByRole('tabpanel', { name: ARTIFACT_FILES[artifact] })

  closeSheet = async () => {
    if (!this.isMobile) return
    await this.sheet()
      .getByRole('button', { name: this.copy.t('workspace.sheet.close') })
      .click()
    await expect(this.sheet()).toBeHidden()
  }

  card = (artifact: ArtifactId, anchor: string) =>
    this.view(artifact).locator(`[data-anchor="${anchor}"]`)

  // The card is at the top of its view, or the view can't scroll further
  landedOn = async (artifact: ArtifactId, anchor: string) => {
    // In Show everything a group and its section can share a name
    const card = this.card(artifact, anchor).first()
    await expect(card).toBeInViewport()
    await expect
      .poll(() =>
        card.evaluate((element, gap) => {
          let region = element.parentElement
          while (
            region &&
            !/auto|scroll/.test(getComputedStyle(region).overflowY)
          )
            region = region.parentElement
          if (!region) return false
          const offset =
            element.getBoundingClientRect().top -
            region.getBoundingClientRect().top
          const rest =
            region.scrollHeight - region.clientHeight - region.scrollTop
          return Math.abs(offset) <= gap || (offset > 0 && rest <= 1)
        }, LANDING_GAP_PX),
      )
      .toBe(true)
  }

  // The app's frame hides what sticks out, so the parts inside are measured
  chatFitsWidth = async () => {
    await expectNoOverflow('page', this.page.locator('html'))
    await expectNoOverflow('frame', this.page.locator('main:visible'))
    await expectNoOverflow(
      'messages',
      this.page.locator(`#${CHAT_SLOT_ID} [role="region"]:visible`),
    )
  }

  fitsWidth = async (artifact: ArtifactId) => {
    await this.chatFitsWidth()
    const view = this.view(artifact)
    await expectNoOverflow(
      'view',
      this.isMobile ? view.locator('div[tabindex="0"]') : view,
    )
  }
}
