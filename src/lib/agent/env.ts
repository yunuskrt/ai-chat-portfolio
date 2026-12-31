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

const storeEnvSchema = z.object({
  // The client's error repeats a rejected URL, password included
  UPSTASH_REDIS_REST_URL: z.url({ protocol: /^https?$/ }),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1),
})

export type StoreEnv = z.infer<typeof storeEnvSchema>

// null when the counter store is not configured
export const readStoreEnv = (): StoreEnv | null => {
  const parsed = storeEnvSchema.safeParse(process.env)
  return parsed.success ? parsed.data : null
}

export const isProduction = (): boolean => process.env.NODE_ENV === 'production'

// Vercel names each deployment; a local server has no name
export const getDeployment = (): string =>
  process.env.VERCEL_ENV || 'development'

// Keys of the shared database are split by deployment, not by build mode
export const getKeyPrefix = (): 'prod' | 'dev' =>
  getDeployment() === 'production' ? 'prod' : 'dev'

const alertDsnSchema = z.url({ protocol: /^https$/ })

// null when alerts are not set up: nothing is sent
export const readAlertDsn = (): string | null => {
  const parsed = alertDsnSchema.safeParse(process.env.SENTRY_DSN)
  return parsed.success ? parsed.data : null
}
