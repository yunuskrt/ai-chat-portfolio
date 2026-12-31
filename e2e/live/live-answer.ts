import type { Page } from '@playwright/test'
import type { LiveQuestion } from '@e2e/live/questions'
import { CHAT_ENDPOINT, parseEvent } from '@/lib/agent/client'
import type { Citation } from '@/lib/agent/protocol'
import type { ArtifactId } from '@/lib/content/schemas'

export type LiveAnswer = {
  reply: string
  artifact: ArtifactId | null
  citations: Citation[]
  focus: string | null
}

const EVIDENCE: ArtifactId[] = ['projects', 'experience', 'credentials']

declare global {
  interface Window {
    liveAnswer?: Promise<string>
  }
}

// Runs in the page: keeps a copy of the answer while the app reads it
const copyAnswer = (endpoint: string) => {
  const original = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const response = await original(input, init)
    const address = input instanceof Request ? input.url : input
    const { pathname } = new URL(address, window.location.href)
    if (pathname !== endpoint || !response.body) return response
    const [forApp, forCheck] = response.body.tee()
    window.liveAnswer = new Response(forCheck).text()
    return new Response(forApp, response)
  }
}

export const recordAnswers = (page: Page) =>
  page.addInitScript(copyAnswer, CHAT_ENDPOINT)

export const readAnswer = async (page: Page): Promise<LiveAnswer> => {
  const lines = await page.evaluate(() => window.liveAnswer ?? '')
  const answer: LiveAnswer = {
    reply: '',
    artifact: null,
    citations: [],
    focus: null,
  }
  for (const line of lines.split('\n').filter(Boolean)) {
    const event = parseEvent(line)
    if (event.type === 'text') answer.reply += event.delta
    if (event.type === 'artifact') {
      answer.artifact = event.artifact
      answer.citations = event.citations
      answer.focus = event.focus
    }
  }
  return answer
}

// Skills share a view with the roles but are a section of their own
const sectionOf = ({ anchor, artifact }: Citation) =>
  anchor === 'skills' ? anchor : artifact

export const findProblems = (
  { cites, focus, minSections, opens }: LiveQuestion,
  answer: LiveAnswer,
): string[] => {
  const problems: string[] = []
  const anchors = answer.citations.map(({ anchor }) => anchor)
  const isRightView =
    opens === 'evidence'
      ? answer.artifact !== null && EVIDENCE.includes(answer.artifact)
      : opens === undefined || opens === answer.artifact
  if (!isRightView) problems.push(`opened ${answer.artifact}, not ${opens}`)
  if (cites?.length === 0 && anchors.length > 0)
    problems.push(`cited ${anchors.join(', ')}, expected nothing`)
  for (const anchor of cites ?? [])
    if (!anchors.includes(anchor)) problems.push(`did not cite ${anchor}`)
  const sections = new Set(answer.citations.map(sectionOf)).size
  if (minSections && sections < minSections)
    problems.push(`cited ${sections} section(s), expected ${minSections}`)
  if (focus !== undefined && focus !== answer.focus)
    problems.push(`focused ${answer.focus}, not ${focus}`)
  return problems
}
