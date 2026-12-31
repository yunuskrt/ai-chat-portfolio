import 'server-only'
import type { FunctionTool } from 'openai/resources/responses/responses'
import { z } from 'zod'
import type { Knowledge, SectionId } from '@/lib/agent/knowledge'
import type { AgentStep, Citation } from '@/lib/agent/protocol'
import type { ArtifactId } from '@/lib/content/schemas'

export const MAX_CITATIONS = 6

const PAIR_SEPARATOR = '#'

const NO_ANSWER_VIEW: ArtifactId = 'contact'

export type ToolCall = { name: string; arguments: string }

export type ToolResult = {
  step: AgentStep | null
  artifact: {
    artifact: ArtifactId
    citations: Citation[]
    focus: string | null
  } | null
  output: string
}

const readSectionSchema = (knowledge: Knowledge) =>
  z.strictObject({
    section: z.enum(knowledge.sections as [SectionId, ...SectionId[]]),
  })

// Everything only repeats the other views' anchors, so it is never cited
const citableViews = ({ artifacts }: Knowledge) =>
  artifacts.filter((id) => id !== 'everything')

const citablePairs = (knowledge: Knowledge) =>
  citableViews(knowledge).flatMap((id) =>
    knowledge.anchors[id].map((anchor) => `${id}${PAIR_SEPARATOR}${anchor}`),
  )

const showArtifactSchema = (knowledge: Knowledge) =>
  z.strictObject({
    artifact: z.enum(knowledge.artifacts as [ArtifactId, ...ArtifactId[]]),
    found: z.boolean(),
    anchors: z.array(z.string()).max(MAX_CITATIONS),
    focus: z.string().nullable(),
  })

// The model is offered only real pairs; the server still checks each one
const showArtifactParameters = (knowledge: Knowledge) => {
  const pair = z.enum(citablePairs(knowledge) as [string, ...string[]])
  return showArtifactSchema(knowledge).extend({
    anchors: z.array(pair).max(MAX_CITATIONS),
    focus: pair.nullable(),
  })
}

const toParameters = (schema: z.ZodType): Record<string, unknown> => {
  const parameters: Record<string, unknown> = { ...z.toJSONSchema(schema) }
  delete parameters.$schema
  return parameters
}

const anchorList = (knowledge: Knowledge) =>
  citableViews(knowledge)
    .map((id) => `${id}: ${knowledge.anchors[id].join(', ')}`)
    .join('; ')

export const buildTools = (knowledge: Knowledge): FunctionTool[] => [
  {
    type: 'function',
    name: 'read_section',
    description:
      'Read one section of the portfolio as JSON. The only source of facts.',
    parameters: toParameters(readSectionSchema(knowledge)),
    strict: true,
  },
  {
    type: 'function',
    name: 'show_artifact',
    description: `Call at most once, only when a view shows more than the reply; skip it for a short fact such as a name or location. Open the portfolio view holding most of the answer's evidence, and cite up to ${MAX_CITATIONS} items that support it, from any view, as view${PAIR_SEPARATOR}anchor. Set found to true only if the sections mention what the visitor asked about; set it to false when nothing in them mentions it (for example a technology that appears in no section), even if the reply says so. With found false, contact opens and nothing is cited. Set focus to the one item the answer is about (one project, role, certificate or badge), as view${PAIR_SEPARATOR}anchor in the view that opens; set it to null for a topic, a whole section or no answer. Anchors per view: ${anchorList(knowledge)}.`,
    parameters: toParameters(showArtifactParameters(knowledge)),
    strict: true,
  },
]

const parseArguments = (raw: string): unknown => {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const rejected = (message: string): ToolResult => ({
  step: null,
  artifact: null,
  output: JSON.stringify({ ok: false, error: message }),
})

const readSection = (args: unknown, knowledge: Knowledge): ToolResult => {
  const parsed = readSectionSchema(knowledge).safeParse(args)
  if (!parsed.success) return rejected('Unknown section')
  const { section } = parsed.data
  return {
    step: { tool: 'read', arg: `${section}.json` },
    artifact: null,
    output: knowledge.readSection(section),
  }
}

// Only called on a pair from citablePairs, so both parts are known
const toCitation = (pair: string): Citation => {
  const at = pair.indexOf(PAIR_SEPARATOR)
  return {
    artifact: pair.slice(0, at) as ArtifactId,
    anchor: pair.slice(at + 1),
  }
}

// A focus must be a real item of the view that opens
const keepFocus = (
  focus: string | null,
  artifact: ArtifactId,
  pairs: string[],
): Citation | null => {
  if (focus === null || !pairs.includes(focus)) return null
  const citation = toCitation(focus)
  return citation.artifact === artifact ? citation : null
}

const showArtifact = (args: unknown, knowledge: Knowledge): ToolResult => {
  const parsed = showArtifactSchema(knowledge).safeParse(args)
  if (!parsed.success) return rejected('Unknown artifact')
  const { found, anchors, focus } = parsed.data
  // Without an answer, contact opens and nothing is cited
  const artifact = found ? parsed.data.artifact : NO_ANSWER_VIEW
  const pairs = citablePairs(knowledge)
  const kept = found ? keepFocus(focus, artifact, pairs) : null
  // A focus the model forgot to cite leads the chips
  const leading =
    kept && focus !== null && !anchors.includes(focus) ? [focus] : []
  const citations = [...new Set(found ? [...leading, ...anchors] : [])]
    .filter((pair) => pairs.includes(pair))
    .slice(0, MAX_CITATIONS)
    .map(toCitation)
  return {
    step: { tool: 'render', arg: `${artifact}.tsx` },
    artifact: { artifact, citations, focus: kept?.anchor ?? null },
    output: JSON.stringify({ ok: true }),
  }
}

export const runTool = (call: ToolCall, knowledge: Knowledge): ToolResult => {
  const args = parseArguments(call.arguments)
  switch (call.name) {
    case 'read_section':
      return readSection(args, knowledge)
    case 'show_artifact':
      return showArtifact(args, knowledge)
    default:
      return rejected('Unknown tool')
  }
}
