import type { AssistantMessage } from '@/lib/chat/reducer'

export type StepStatus = 'done' | 'running' | 'waiting'

export type Step = { tool: string; arg: string }

export const stepStatus = (
  index: number,
  { phase, stepsDone }: Pick<AssistantMessage, 'phase' | 'stepsDone'>,
): StepStatus => {
  if (phase !== 'steps' || index < stepsDone) return 'done'
  return index === stepsDone ? 'running' : 'waiting'
}

// File arguments stay bare, other arguments are quoted, as in the design
export const formatStep = ({ tool, arg }: Step) => ({
  fn: tool,
  arg: arg.includes('.') ? arg : `"${arg}"`,
})
