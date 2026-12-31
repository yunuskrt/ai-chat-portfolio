import type { Citation, StreamEvent } from '@/lib/agent/protocol'
import type { ArtifactId } from '@/lib/content/schemas'

export const step = (tool: string, arg: string): StreamEvent => ({
  type: 'step',
  tool,
  arg,
})

export const STEP_DONE: StreamEvent = { type: 'stepDone' }

export const text = (delta: string): StreamEvent => ({ type: 'text', delta })

export const show = (
  artifact: ArtifactId,
  citations: Citation[],
  focus: string | null = null,
): StreamEvent => ({ type: 'artifact', artifact, citations, focus })
