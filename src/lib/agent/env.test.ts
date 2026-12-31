import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const loadEnv = async () => (await import('@/lib/agent/env')).getAgentEnv

describe('getAgentEnv', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns both variables when they are set', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    vi.stubEnv('OPENAI_MODEL', 'gpt-6-luna')
    expect((await loadEnv())()).toEqual({
      OPENAI_API_KEY: 'sk-test',
      OPENAI_MODEL: 'gpt-6-luna',
    })
  })

  it('returns null when the key is missing or blank', async () => {
    vi.stubEnv('OPENAI_API_KEY', '  ')
    vi.stubEnv('OPENAI_MODEL', 'gpt-6-luna')
    expect((await loadEnv())()).toBeNull()
  })

  it('returns null when the model is missing', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    vi.stubEnv('OPENAI_MODEL', '')
    expect((await loadEnv())()).toBeNull()
  })

  it('reads the environment once', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    vi.stubEnv('OPENAI_MODEL', 'gpt-6-luna')
    const getAgentEnv = await loadEnv()
    const first = getAgentEnv()
    vi.stubEnv('OPENAI_API_KEY', 'sk-changed')
    expect(getAgentEnv()).toBe(first)
  })
})

describe('counter store env', () => {
  const load = async () => import('@/lib/agent/env')

  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reads the Upstash URL and token when both are valid', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://example.upstash.io')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token')
    expect((await load()).readStoreEnv()).toEqual({
      UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 'token',
    })
  })

  it('returns null for a missing token or an invalid URL', async () => {
    const { readStoreEnv } = await load()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://example.upstash.io')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
    expect(readStoreEnv()).toBeNull()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'not a url')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token')
    expect(readStoreEnv()).toBeNull()
  })

  it('returns null for the Redis address in place of the REST one', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'rediss://default:pw@example.com:6379')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token')
    expect((await load()).readStoreEnv()).toBeNull()
  })

  it('accepts only an https address for alerts', async () => {
    const { readAlertDsn } = await load()
    vi.stubEnv('SENTRY_DSN', '')
    expect(readAlertDsn()).toBeNull()
    vi.stubEnv('SENTRY_DSN', 'http://key@example.com/1')
    expect(readAlertDsn()).toBeNull()
    vi.stubEnv('SENTRY_DSN', 'https://key@example.com/1')
    expect(readAlertDsn()).toBe('https://key@example.com/1')
  })

  it('uses the prod key prefix only on the production deployment', async () => {
    const { getKeyPrefix } = await load()
    vi.stubEnv('VERCEL_ENV', 'production')
    expect(getKeyPrefix()).toBe('prod')
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(getKeyPrefix()).toBe('dev')
    vi.stubEnv('VERCEL_ENV', '')
    expect(getKeyPrefix()).toBe('dev')
  })
})
