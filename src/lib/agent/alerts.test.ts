import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ALERT_INTERVAL_MS,
  buildEnvelope,
  outcomeAlert,
  parseDsn,
} from '@/lib/agent/alerts'
import type { Outcome } from '@/lib/agent/outcome'

const DSN = 'https://publickey@o1.ingest.de.sentry.io/42'
const ALERT = {
  title: 'Live chat failed',
  reason: 'OpenAI 401 invalid_api_key',
  tags: { outcome: 'failed', locale: 'en' },
}

describe('outcomeAlert', () => {
  const alertFor = (outcome: Outcome, reason: string | null) =>
    outcomeAlert({ outcome, reason, locale: 'en' })

  it.each([
    ['failed', 'OpenAI 401 invalid_api_key'],
    ['late', 'no first event'],
    ['limited', 'site'],
    ['limited', 'store'],
    ['limited', 'store: UpstashError'],
  ] as const)('alerts for %s (%s)', (outcome, reason) => {
    expect(alertFor(outcome, reason)).toMatchObject({
      reason,
      tags: { outcome, locale: 'en' },
    })
  })

  it.each([
    ['answered', null],
    ['left', null],
    ['limited', 'minute'],
    ['limited', 'day'],
  ] as const)('stays quiet for %s (%s)', (outcome, reason) => {
    expect(alertFor(outcome, reason)).toBeNull()
  })
})

describe('parseDsn', () => {
  it('splits the address into the envelope URL and the public key', () => {
    expect(parseDsn(DSN)).toEqual({
      url: 'https://o1.ingest.de.sentry.io/api/42/envelope/',
      publicKey: 'publickey',
    })
  })

  it('rejects an address without a key or a project number', () => {
    expect(parseDsn('https://o1.ingest.de.sentry.io/42')).toBeNull()
    expect(parseDsn('https://publickey@o1.ingest.de.sentry.io/')).toBeNull()
  })
})

describe('buildEnvelope', () => {
  it('holds only the fields we choose', () => {
    const date = new Date('2027-01-01T00:00:00.000Z')
    const lines = buildEnvelope(ALERT, 'production', date).split('\n')
    const [header, item, event] = lines.slice(0, 3).map((l) => JSON.parse(l))
    expect(lines).toHaveLength(4)
    expect(item).toEqual({ type: 'event' })
    expect(header).toEqual({
      event_id: event.event_id,
      sent_at: '2027-01-01T00:00:00.000Z',
    })
    expect(event).toEqual({
      event_id: expect.stringMatching(/^[0-9a-f]{32}$/),
      timestamp: date.getTime() / 1000,
      platform: 'node',
      level: 'error',
      environment: 'production',
      message: 'Live chat failed: OpenAI 401 invalid_api_key',
      fingerprint: ['Live chat failed', 'OpenAI 401 invalid_api_key'],
      tags: { outcome: 'failed', locale: 'en' },
      sdk: {
        name: 'ai-chat-portfolio',
        version: '1.0.0',
        settings: { infer_ip: 'never' },
      },
    })
  })
})

describe('sendAlert', () => {
  const fetchMock = vi.fn<typeof fetch>()

  const load = async () => (await import('@/lib/agent/alerts')).sendAlert

  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('SENTRY_DSN', DSN)
    fetchMock.mockReset().mockResolvedValue(new Response())
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('posts to the project with its public key', async () => {
    await (
      await load()
    )(ALERT)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://o1.ingest.de.sentry.io/api/42/envelope/')
    expect(new Headers(init?.headers).get('X-Sentry-Auth')).toContain(
      'sentry_key=publickey',
    )
  })

  it('sends the same alert once per interval, and others at once', async () => {
    const sendAlert = await load()
    await sendAlert(ALERT)
    await sendAlert(ALERT)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await sendAlert({ ...ALERT, reason: 'OpenAI 503' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    vi.advanceTimersByTime(ALERT_INTERVAL_MS)
    await sendAlert(ALERT)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('sends nothing without an address', async () => {
    vi.stubEnv('SENTRY_DSN', '')
    await (
      await load()
    )(ALERT)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('never throws when the alert cannot be sent', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))
    await expect((await load())(ALERT)).resolves.toBeUndefined()
  })
})
