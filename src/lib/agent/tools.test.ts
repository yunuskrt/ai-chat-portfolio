import { describe, expect, it } from 'vitest'
import { buildKnowledge } from '@/lib/agent/knowledge'
import { MAX_CITATIONS, buildTools, runTool } from '@/lib/agent/tools'
import { getPortfolio } from '@/lib/content/load'

const portfolio = getPortfolio('en')
const knowledge = buildKnowledge(portfolio)
const projectId = portfolio.projects[0].id

const call = (name: string, args: unknown) => ({
  name,
  arguments: typeof args === 'string' ? args : JSON.stringify(args),
})

const output = (result: { output: string }) => JSON.parse(result.output)

describe('buildTools', () => {
  it('defines read_section and show_artifact as strict functions', () => {
    const tools = buildTools(knowledge)
    expect(tools.map((tool) => tool.name)).toEqual([
      'read_section',
      'show_artifact',
    ])
    tools.forEach((tool) => {
      expect(tool.strict).toBe(true)
      expect(tool.parameters).not.toHaveProperty('$schema')
      expect(tool.parameters).toHaveProperty('additionalProperties', false)
    })
  })

  it('describes show_artifact as optional', () => {
    const show = buildTools(knowledge).find(
      (tool) => tool.name === 'show_artifact',
    )
    expect(show?.description).toContain(
      'only when a view shows more than the reply; skip it for a short fact',
    )
  })

  it('offers only available sections and artifacts', () => {
    const empty = buildKnowledge({ ...portfolio, certificates: [] })
    const text = JSON.stringify(buildTools(empty)[0].parameters)
    expect(text).not.toContain('certificates')
    expect(text).toContain('projects')
  })
})

describe('read_section', () => {
  it('returns the section and a read step', () => {
    const result = runTool(
      call('read_section', { section: 'projects' }),
      knowledge,
    )
    expect(result.step).toEqual({ tool: 'read', arg: 'projects.json' })
    expect(result.artifact).toBeNull()
    expect(output(result)[0].id).toBe(projectId)
  })

  it('rejects unknown sections without a step', () => {
    const result = runTool(
      call('read_section', { section: 'salary' }),
      knowledge,
    )
    expect(result.step).toBeNull()
    expect(output(result)).toEqual({ ok: false, error: 'Unknown section' })
  })

  it('rejects arguments that are not JSON', () => {
    const result = runTool(call('read_section', '{section:'), knowledge)
    expect(result.step).toBeNull()
    expect(output(result).ok).toBe(false)
  })
})

describe('show_artifact', () => {
  const project = `projects#${projectId}`
  const roleId = portfolio.experience[0].id

  it('returns a render step and the artifact with its citations', () => {
    const result = runTool(
      call('show_artifact', {
        found: true,
        artifact: 'projects',
        anchors: [project],
        focus: null,
      }),
      knowledge,
    )
    expect(result.step).toEqual({ tool: 'render', arg: 'projects.tsx' })
    expect(result.artifact).toEqual({
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: projectId }],
      focus: null,
    })
    expect(output(result)).toEqual({ ok: true })
  })

  it('cites items from several views, in the given order', () => {
    const result = runTool(
      call('show_artifact', {
        found: true,
        artifact: 'projects',
        anchors: [
          project,
          'experience#skills',
          `experience#${roleId}`,
          'contact#email',
        ],
        focus: null,
      }),
      knowledge,
    )
    expect(result.artifact).toEqual({
      artifact: 'projects',
      citations: [
        { artifact: 'projects', anchor: projectId },
        { artifact: 'experience', anchor: 'skills' },
        { artifact: 'experience', anchor: roleId },
        { artifact: 'contact', anchor: 'email' },
      ],
      focus: null,
    })
  })

  it('drops unknown, malformed, repeated and Everything anchors', () => {
    const result = runTool(
      call('show_artifact', {
        found: true,
        artifact: 'projects',
        anchors: [
          project,
          'projects#made-up',
          projectId,
          'blog#post',
          'everything#projects',
          project,
        ],
        focus: null,
      }),
      knowledge,
    )
    expect(result.artifact?.citations).toEqual([
      { artifact: 'projects', anchor: projectId },
    ])
  })

  it('opens contact and cites nothing when the sections hold no answer', () => {
    const result = runTool(
      call('show_artifact', {
        found: false,
        artifact: 'experience',
        anchors: ['experience#skills', project],
        focus: project,
      }),
      knowledge,
    )
    expect(result.step).toEqual({ tool: 'render', arg: 'contact.tsx' })
    expect(result.artifact).toEqual({
      artifact: 'contact',
      citations: [],
      focus: null,
    })
  })

  it('rejects a call without found or focus', () => {
    const noFound = runTool(
      call('show_artifact', {
        artifact: 'projects',
        anchors: [project],
        focus: null,
      }),
      knowledge,
    )
    expect(noFound.artifact).toBeNull()
    const noFocus = runTool(
      call('show_artifact', {
        found: true,
        artifact: 'projects',
        anchors: [project],
      }),
      knowledge,
    )
    expect(noFocus.artifact).toBeNull()
  })

  it('rejects unknown artifacts and more than the citation limit', () => {
    expect(MAX_CITATIONS).toBe(6)
    const unknown = runTool(
      call('show_artifact', {
        found: true,
        artifact: 'blog',
        anchors: [],
        focus: null,
      }),
      knowledge,
    )
    expect(unknown.step).toBeNull()
    expect(unknown.artifact).toBeNull()
    const anchors = Array.from({ length: MAX_CITATIONS + 1 }, () => project)
    const tooMany = runTool(
      call('show_artifact', {
        found: true,
        artifact: 'projects',
        anchors,
        focus: null,
      }),
      knowledge,
    )
    expect(tooMany.artifact).toBeNull()
  })
})

describe('show_artifact focus', () => {
  const project = `projects#${projectId}`
  const roleId = portfolio.experience[0].id
  const show = (args: Record<string, unknown>) =>
    runTool(call('show_artifact', { found: true, ...args }), knowledge).artifact

  it('keeps a real item of the view that opens, as its anchor', () => {
    expect(
      show({ artifact: 'projects', anchors: [project], focus: project }),
    ).toEqual({
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: projectId }],
      focus: projectId,
    })
    expect(
      show({
        artifact: 'experience',
        anchors: [],
        focus: `experience#${roleId}`,
      })?.focus,
    ).toBe(roleId)
  })

  it('drops a focus in another view, unknown, malformed or in Everything', () => {
    const focusOf = (focus: string) =>
      show({ artifact: 'projects', anchors: [project], focus })?.focus
    expect(focusOf(`experience#${roleId}`)).toBeNull()
    expect(focusOf('projects#made-up')).toBeNull()
    expect(focusOf(projectId)).toBeNull()
    expect(focusOf('everything#projects')).toBeNull()
  })

  it('cites a focus the model left out first, within the limit', () => {
    const others = knowledge.artifacts
      .filter((id) => id !== 'everything')
      .flatMap((id) => knowledge.anchors[id].map((anchor) => `${id}#${anchor}`))
      .filter((pair) => pair !== project)
      .slice(0, MAX_CITATIONS)
    expect(others).toHaveLength(MAX_CITATIONS)
    const result = show({
      artifact: 'projects',
      anchors: others,
      focus: project,
    })
    expect(result?.citations).toHaveLength(MAX_CITATIONS)
    expect(result?.citations[0]).toEqual({
      artifact: 'projects',
      anchor: projectId,
    })
  })

  it('keeps the model order when the focus is already cited', () => {
    const result = show({
      artifact: 'projects',
      anchors: ['experience#skills', project],
      focus: project,
    })
    expect(result?.citations).toEqual([
      { artifact: 'experience', anchor: 'skills' },
      { artifact: 'projects', anchor: projectId },
    ])
  })
})

describe('show_artifact parameters', () => {
  const anchorEnum = (target: typeof knowledge): string[] => {
    const parameters = buildTools(target)[1].parameters as {
      properties: { anchors: { items: { enum: string[] }; maxItems: number } }
    }
    expect(parameters.properties.anchors.maxItems).toBe(MAX_CITATIONS)
    return parameters.properties.anchors.items.enum
  }

  it('offers every artifact#anchor pair except Everything', () => {
    const expected = knowledge.artifacts
      .filter((id) => id !== 'everything')
      .flatMap((id) => knowledge.anchors[id].map((anchor) => `${id}#${anchor}`))
    expect(anchorEnum(knowledge)).toEqual(expected)
    expect(
      anchorEnum(knowledge).some((pair) => pair.startsWith('everything#')),
    ).toBe(false)
  })

  it('requires a focus that is one of the pairs, or null', () => {
    const parameters = buildTools(knowledge)[1].parameters as {
      required: string[]
      properties: { focus: { anyOf: { type: string; enum?: string[] }[] } }
    }
    expect(parameters.required).toContain('focus')
    const types = parameters.properties.focus.anyOf.map(({ type }) => type)
    expect(types).toEqual(['string', 'null'])
    expect(parameters.properties.focus.anyOf[0].enum).toEqual(
      anchorEnum(knowledge),
    )
  })

  it('follows the content', () => {
    const certificate = portfolio.certificates[0].id
    expect(anchorEnum(knowledge)).toContain(`credentials#${certificate}`)
    const empty = buildKnowledge({ ...portfolio, certificates: [] })
    expect(anchorEnum(empty)).not.toContain(`credentials#${certificate}`)
    expect(anchorEnum(empty)).not.toContain('credentials#certificates')
  })
})

describe('runTool', () => {
  it('rejects unknown tools', () => {
    const result = runTool(call('send_email', {}), knowledge)
    expect(result).toEqual({
      step: null,
      artifact: null,
      output: JSON.stringify({ ok: false, error: 'Unknown tool' }),
    })
  })
})
