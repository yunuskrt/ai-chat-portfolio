import 'server-only'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { getKeyPrefix, isProduction, readStoreEnv } from '@/lib/agent/env'
import { AgentError } from '@/lib/agent/errors'

export const VISITOR_PER_MINUTE = 10
export const VISITOR_PER_DAY = 40
export const SITE_PER_DAY = 1000
export const STORE_TIMEOUT_MS = 3000

const MINUTE_MS = 60_000
const DAY_MS = 86_400_000
const SITE_KEY = 'all'

// Visitor limits first: a visitor over their quota never uses the site's
export const LIMIT_ORDER = ['minute', 'day', 'site'] as const

export type LimitScope = (typeof LIMIT_ORDER)[number]

export type LimitResult =
  { ok: true } | { ok: false; scope: LimitScope | 'store' }

// true when the request may pass; each passing call counts one
export type Limiter = { allow: (key: string) => Promise<boolean> }

export type LimitStore = Record<LimitScope, Limiter>

export const fromRatelimit = (ratelimit: Ratelimit): Limiter => ({
  allow: async (key) => {
    const { success, reason } = await ratelimit.limit(key)
    // The library lets requests pass on timeout; we refuse instead
    if (reason === 'timeout') throw new AgentError('timeout')
    return success
  },
})

export const createUpstashStore = (
  redis: Redis,
  prefix: string,
): LimitStore => {
  const limiter = (
    scope: LimitScope,
    algorithm: ConstructorParameters<typeof Ratelimit>[0]['limiter'],
  ) =>
    fromRatelimit(
      new Ratelimit({
        redis,
        limiter: algorithm,
        prefix: `${prefix}:${scope}`,
        timeout: STORE_TIMEOUT_MS,
      }),
    )
  return {
    minute: limiter(
      'minute',
      Ratelimit.slidingWindow(VISITOR_PER_MINUTE, '1 m'),
    ),
    // A fixed 1-day window starts at 00:00 UTC
    day: limiter('day', Ratelimit.fixedWindow(VISITOR_PER_DAY, '1 d')),
    site: limiter('site', Ratelimit.fixedWindow(SITE_PER_DAY, '1 d')),
  }
}

export const createMemoryStore = (now: () => number = Date.now): LimitStore => {
  const recent = new Map<string, number[]>()
  const daily = new Map<string, number>()
  const sliding = (limit: number): Limiter => ({
    allow: async (key) => {
      const time = now()
      const hits = (recent.get(key) ?? []).filter((t) => t > time - MINUTE_MS)
      const allowed = hits.length < limit
      recent.set(key, allowed ? [...hits, time] : hits)
      return allowed
    },
  })
  const fixedDay = (scope: LimitScope, limit: number): Limiter => ({
    allow: async (key) => {
      const id = `${scope}:${key}:${Math.floor(now() / DAY_MS)}`
      const count = daily.get(id) ?? 0
      if (count >= limit) return false
      daily.set(id, count + 1)
      return true
    },
  })
  return {
    minute: sliding(VISITOR_PER_MINUTE),
    day: fixedDay('day', VISITOR_PER_DAY),
    site: fixedDay('site', SITE_PER_DAY),
  }
}

let cached: LimitStore | null | undefined

// Upstash when configured; memory in development only; null refuses all
export const getLimitStore = (): LimitStore | null => {
  if (cached !== undefined) return cached
  const env = readStoreEnv()
  if (env) {
    const redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    })
    cached = createUpstashStore(redis, getKeyPrefix())
  } else {
    cached = isProduction() ? null : createMemoryStore()
  }
  return cached
}

export const checkLimits = async (
  visitor: string,
  store: LimitStore | null,
  onError?: (error: unknown) => void,
): Promise<LimitResult> => {
  if (!store) return { ok: false, scope: 'store' }
  try {
    for (const scope of LIMIT_ORDER) {
      const key = scope === 'site' ? SITE_KEY : visitor
      if (!(await store[scope].allow(key))) return { ok: false, scope }
    }
    return { ok: true }
  } catch (error) {
    onError?.(error)
    return { ok: false, scope: 'store' }
  }
}
