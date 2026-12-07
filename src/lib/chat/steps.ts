export type StepStatus = 'done' | 'running' | 'waiting'

export type Step = { tool: string; arg: string }

// Prewritten steps run only in the steps phase; live ones until the end
export const stepStatus = (
  index: number,
  { isRunning, stepsDone }: { isRunning: boolean; stepsDone: number },
): StepStatus => {
  if (!isRunning || index < stepsDone) return 'done'
  return index === stepsDone ? 'running' : 'waiting'
}

// File arguments stay bare, other arguments are quoted, as in the design
export const formatStep = ({ tool, arg }: Step) => ({
  fn: tool,
  arg: arg.includes('.') ? arg : `"${arg}"`,
})
