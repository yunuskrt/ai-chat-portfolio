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
  it('returns a render step and the artifact with its citations', () => {
    const result = runTool(
      call('show_artifact', { artifact: 'projects', anchors: [projectId] }),
      knowledge,
    )
    expect(result.step).toEqual({ tool: 'render', arg: 'projects.tsx' })
    expect(result.artifact).toEqual({
      artifact: 'projects',
      citations: [{ artifact: 'projects', anchor: projectId }],
    })
    expect(output(result)).toEqual({ ok: true })
  })

  it('drops unknown and repeated anchors', () => {
    const result = runTool(
      call('show_artifact', {
        artifact: 'projects',
        anchors: [projectId, 'made-up', projectId],
      }),
      knowledge,
    )
    expect(result.artifact?.citations).toEqual([
      { artifact: 'projects', anchor: projectId },
    ])
  })

  it('keeps anchors of the shown artifact only', () => {
    const result = runTool(
      call('show_artifact', {
        artifact: 'contact',
        anchors: [projectId, 'email'],
      }),
      knowledge,
    )
    expect(result.artifact?.citations).toEqual([
      { artifact: 'contact', anchor: 'email' },
    ])
  })

  it('rejects unknown artifacts and too many anchors', () => {
    const unknown = runTool(
      call('show_artifact', { artifact: 'blog', anchors: [] }),
      knowledge,
    )
    expect(unknown.step).toBeNull()
    expect(unknown.artifact).toBeNull()
    const anchors = Array.from({ length: MAX_CITATIONS + 1 }, () => projectId)
    const tooMany = runTool(
      call('show_artifact', { artifact: 'projects', anchors }),
      knowledge,
    )
    expect(tooMany.artifact).toBeNull()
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
