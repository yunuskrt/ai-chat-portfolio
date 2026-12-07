import 'server-only'
import type { FunctionTool } from 'openai/resources/responses/responses'
import { z } from 'zod'
import type { Knowledge, SectionId } from '@/lib/agent/knowledge'
import type { AgentStep, Citation } from '@/lib/agent/protocol'
import type { ArtifactId } from '@/lib/content/schemas'

export const MAX_CITATIONS = 3

export type ToolCall = { name: string; arguments: string }

export type ToolResult = {
  step: AgentStep | null
  artifact: { artifact: ArtifactId; citations: Citation[] } | null
  output: string
}

const readSectionSchema = (knowledge: Knowledge) =>
  z.strictObject({
    section: z.enum(knowledge.sections as [SectionId, ...SectionId[]]),
  })

const showArtifactSchema = (knowledge: Knowledge) =>
  z.strictObject({
    artifact: z.enum(knowledge.artifacts as [ArtifactId, ...ArtifactId[]]),
    anchors: z.array(z.string()).max(MAX_CITATIONS),
  })

const toParameters = (schema: z.ZodType): Record<string, unknown> => {
  const parameters: Record<string, unknown> = { ...z.toJSONSchema(schema) }
  delete parameters.$schema
  return parameters
}

const anchorList = ({ artifacts, anchors }: Knowledge) =>
  artifacts.map((id) => `${id}: ${anchors[id].join(', ')}`).join('; ')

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
    description: `Open the portfolio view the answer is about, with up to ${MAX_CITATIONS} anchors that support it. Anchors per view: ${anchorList(knowledge)}.`,
    parameters: toParameters(showArtifactSchema(knowledge)),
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

const showArtifact = (args: unknown, knowledge: Knowledge): ToolResult => {
  const parsed = showArtifactSchema(knowledge).safeParse(args)
  if (!parsed.success) return rejected('Unknown artifact')
  const { artifact, anchors } = parsed.data
  const known = knowledge.anchors[artifact]
  const citations = [...new Set(anchors)]
    .filter((anchor) => known.includes(anchor))
    .map((anchor) => ({ artifact, anchor }))
  return {
    step: { tool: 'render', arg: `${artifact}.tsx` },
    artifact: { artifact, citations },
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
