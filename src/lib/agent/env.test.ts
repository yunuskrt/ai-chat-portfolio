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
