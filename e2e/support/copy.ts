import { createTranslator } from 'next-intl'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import type { Locale } from '@/i18n/locales'
import type { Citation } from '@/lib/chat/answers'
import { parseReply, toPlainText } from '@/lib/chat/reply'
import { getItemNames, isSectionAnchor } from '@/lib/content/anchors'
import { credentialsLabelKey, getCredentialsState } from '@/lib/content/derived'
import { getChat, getPortfolio } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'

// The i18n tests prove that all three files have the same keys
const MESSAGES: Record<Locale, typeof en> = { en, tr, fr }

// Every text and name a test expects, read from the app's own files
export const createCopy = (locale: Locale) => {
  const t = createTranslator({ locale, messages: MESSAGES[locale] })
  const chat = getChat(locale)
  const portfolio = getPortfolio(locale)
  const itemNames = getItemNames(portfolio)
  const credentials = getCredentialsState(portfolio)

  const intent = (id: string) => {
    const found = chat.intents.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`No intent "${id}" in chat.json`)
    return found
  }

  const seeMore = (artifact: ArtifactId) =>
    artifact === 'everything'
      ? t('workspace.header.showEverything')
      : t('chat.answer.seeMore', {
          title: t(
            `artifacts.everything.nav.${credentialsLabelKey(artifact, credentials)}`,
          ),
        })

  const tag = ({ artifact, anchor }: Citation) =>
    itemNames[artifact]?.[anchor] ??
    (isSectionAnchor(anchor) ? t(`chat.anchors.${anchor}`) : anchor)

  // The question chips under an answer, without the ones already answered
  const followUps = (id: string, answered: string[] = []) =>
    intent(id)
      .followUps.filter((followUp) => !answered.includes(followUp.intent))
      .map(({ question }) => question)

  return {
    locale,
    t,
    chat,
    portfolio,
    intent,
    seeMore,
    tag,
    followUps,
    plain: (reply: string) => toPlainText(parseReply(reply)),
  }
}

export type Copy = ReturnType<typeof createCopy>
