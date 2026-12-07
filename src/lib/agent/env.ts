import 'server-only'
import { z } from 'zod'

const agentEnvSchema = z.object({
  OPENAI_API_KEY: z.string().trim().min(1),
  OPENAI_MODEL: z.string().trim().min(1),
})

export type AgentEnv = z.infer<typeof agentEnvSchema>

let cached: AgentEnv | null | undefined

// null when a variable is missing: the endpoint answers with an error
export const getAgentEnv = (): AgentEnv | null => {
  if (cached === undefined) {
    const parsed = agentEnvSchema.safeParse(process.env)
    cached = parsed.success ? parsed.data : null
  }
  return cached
}
