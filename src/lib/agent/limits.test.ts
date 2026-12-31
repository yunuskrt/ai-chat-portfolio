import type { Ratelimit } from '@upstash/ratelimit'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  SITE_PER_DAY,
  VISITOR_PER_DAY,
  VISITOR_PER_MINUTE,
  checkLimits,
  createMemoryStore,
  fromRatelimit,
  type LimitStore,
} from '@/lib/agent/limits'

const START = Date.UTC(2026, 11, 7, 12, 0, 0)
const MINUTE = 60_000
const DAY = 86_400_000

const clock = (start = START) => {
  let time = start
  return {
    now: () => time,
    advance: (ms: number) => {
      time += ms
    },
  }
}

const run = async (store: LimitStore, visitor: string, times: number) => {
  const results = []
  for (let i = 0; i < times; i++)
    results.push(await checkLimits(visitor, store))
  return results
}

describe('minute limit', () => {
  it('trips at VISITOR_PER_MINUTE and not before', async () => {
    const store = createMemoryStore(clock().now)
    const results = await run(store, 'a', VISITOR_PER_MINUTE + 1)
    expect(results.slice(0, -1).every((result) => result.ok)).toBe(true)
    expect(results.at(-1)).toEqual({ ok: false, scope: 'minute' })
  })

  it('slides: requests older than a minute stop counting', async () => {
    const time = clock()
    const store = createMemoryStore(time.now)
    await run(store, 'a', VISITOR_PER_MINUTE)
    time.advance(MINUTE - 1)
    expect(await checkLimits('a', store)).toEqual({
      ok: false,
      scope: 'minute',
    })
    time.advance(1)
    expect(await checkLimits('a', store)).toEqual({ ok: true })
  })

  it('does not count refused attempts', async () => {
    const time = clock()
    const store = createMemoryStore(time.now)
    await run(store, 'a', VISITOR_PER_MINUTE)
    time.advance(MINUTE / 2)
    await run(store, 'a', 5)
    time.advance(MINUTE / 2)
    expect(await checkLimits('a', store)).toEqual({ ok: true })
  })

  it('counts each visitor on their own', async () => {
    const store = createMemoryStore(clock().now)
    await run(store, 'a', VISITOR_PER_MINUTE)
    expect(await checkLimits('b', store)).toEqual({ ok: true })
  })
})

describe('day limit', () => {
  const useDay = async (store: LimitStore, time: ReturnType<typeof clock>) => {
    for (let i = 0; i < VISITOR_PER_DAY; i++) {
      expect((await checkLimits('a', store)).ok).toBe(true)
      time.advance(MINUTE / VISITOR_PER_MINUTE + 1)
    }
  }

  it('trips at VISITOR_PER_DAY, even when the minute is free', async () => {
    const time = clock()
    const store = createMemoryStore(time.now)
    await useDay(store, time)
    time.advance(MINUTE)
    expect(await checkLimits('a', store)).toEqual({ ok: false, scope: 'day' })
  })

  it('resets at 00:00 UTC', async () => {
    const time = clock(Date.UTC(2026, 11, 7, 23, 0, 0))
    const store = createMemoryStore(time.now)
    await useDay(store, time)
    expect((await checkLimits('a', store)).ok).toBe(false)
    time.advance(DAY / 24)
    expect(await checkLimits('a', store)).toEqual({ ok: true })
  })
})

describe('site limit', () => {
  it('counts every visitor and trips at SITE_PER_DAY', async () => {
    const store = createMemoryStore(clock().now)
    for (let i = 0; i < SITE_PER_DAY; i++) {
      expect((await checkLimits(`visitor-${i}`, store)).ok).toBe(true)
    }
    expect(await checkLimits('one-more', store)).toEqual({
      ok: false,
      scope: 'site',
    })
  })
})

describe('checkLimits', () => {
  const limiter = (allowed: boolean) => ({ allow: vi.fn(async () => allowed) })

  it('checks minute, day, then site, and stops at the first refusal', async () => {
    const store = {
      minute: limiter(true),
      day: limiter(false),
      site: limiter(true),
    }
    expect(await checkLimits('a', store)).toEqual({ ok: false, scope: 'day' })
    expect(store.minute.allow).toHaveBeenCalledWith('a')
    expect(store.day.allow).toHaveBeenCalledWith('a')
    expect(store.site.allow).not.toHaveBeenCalled()
  })

  it('uses one shared key for the site', async () => {
    const store = {
      minute: limiter(true),
      day: limiter(true),
      site: limiter(true),
    }
    await checkLimits('a', store)
    expect(store.site.allow).toHaveBeenCalledWith('all')
  })

  it('refuses when there is no store', async () => {
    expect(await checkLimits('a', null)).toEqual({ ok: false, scope: 'store' })
  })

  it('refuses when the store fails, and reports the error', async () => {
    const onError = vi.fn()
    const broken = {
      allow: async () => {
        throw new Error('network')
      },
    }
    const store = { minute: broken, day: limiter(true), site: limiter(true) }
    expect(await checkLimits('a', store, onError)).toEqual({
      ok: false,
      scope: 'store',
    })
    expect(onError).toHaveBeenCalledOnce()
  })
})

describe('fromRatelimit', () => {
  const ratelimit = (success: boolean, reason?: string) =>
    ({ limit: async () => ({ success, reason }) }) as unknown as Ratelimit

  it('passes through the library result', async () => {
    expect(await fromRatelimit(ratelimit(true)).allow('a')).toBe(true)
    expect(await fromRatelimit(ratelimit(false)).allow('a')).toBe(false)
  })

  it('counts a timeout the library let pass as a store failure', async () => {
    const slow = fromRatelimit(ratelimit(true, 'timeout'))
    await expect(slow.allow('a')).rejects.toThrow('timeout')
    const store = { minute: slow, day: slow, site: slow }
    expect(await checkLimits('a', store)).toEqual({ ok: false, scope: 'store' })
  })
})

describe('getLimitStore', () => {
  const load = async () => (await import('@/lib/agent/limits')).getLimitStore

  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('uses memory in development when the store is not configured', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    expect((await load())()).not.toBeNull()
  })

  it('uses Upstash in production when it is configured', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://example.upstash.io')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token')
    const store = (await load())()
    expect(store).not.toBeNull()
    expect(Object.keys(store ?? {})).toEqual(['minute', 'day', 'site'])
  })

  it('returns no store in production for a Redis address, without throwing', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'rediss://default:pw@example.com:6379')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token')
    expect((await load())()).toBeNull()
  })

  it('returns no store in production without its variables', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect((await load())()).toBeNull()
  })
})
