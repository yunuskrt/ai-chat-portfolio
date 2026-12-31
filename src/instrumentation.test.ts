import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onRequestError } from '@/instrumentation'

const sendAlert = vi.hoisted(() => vi.fn())

vi.mock('@/lib/agent/alerts', () => ({ sendAlert }))

const CONTEXT = {
  routerKind: 'App Router',
  routePath: '/[locale]',
  routeType: 'render',
  renderSource: 'react-server-components',
  revalidateReason: undefined,
  renderType: 'dynamic',
} as const

const REQUEST = {
  path: '/en?q=secret',
  method: 'GET',
  headers: { 'x-real-ip': '203.0.113.7' },
}

describe('onRequestError', () => {
  beforeEach(() => {
    sendAlert.mockReset()
    vi.stubEnv('NEXT_RUNTIME', 'nodejs')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reports the name, digest and route pattern only', async () => {
    const error = Object.assign(new TypeError('secret'), { digest: '123' })
    await onRequestError(error, REQUEST, CONTEXT)
    expect(sendAlert.mock.calls).toEqual([
      [
        {
          title: 'Server error',
          reason: 'TypeError in /[locale]',
          tags: { routeType: 'render', digest: '123' },
        },
      ],
    ])
  })

  it('handles a thrown value that is not an error', async () => {
    await onRequestError('secret', REQUEST, CONTEXT)
    expect(sendAlert).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: 'unknown error in /[locale]',
        tags: { routeType: 'render', digest: 'none' },
      }),
    )
  })

  it('does nothing outside the Node.js runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'edge')
    await onRequestError(new Error('x'), REQUEST, CONTEXT)
    expect(sendAlert).not.toHaveBeenCalled()
  })
})
