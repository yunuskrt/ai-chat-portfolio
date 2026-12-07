import { describe, expect, it } from 'vitest'
import {
  UNKNOWN_VISITOR,
  getVisitorId,
  hashVisitor,
  readClientIp,
} from '@/lib/agent/visitor'

const headers = (values: Record<string, string>) => new Headers(values)

describe('readClientIp', () => {
  it('prefers the Vercel header, then x-real-ip, then x-forwarded-for', () => {
    expect(
      readClientIp(
        headers({
          'x-vercel-forwarded-for': '1.1.1.1',
          'x-real-ip': '2.2.2.2',
          'x-forwarded-for': '3.3.3.3',
        }),
      ),
    ).toBe('1.1.1.1')
    expect(
      readClientIp(
        headers({ 'x-real-ip': '2.2.2.2', 'x-forwarded-for': '3.3.3.3' }),
      ),
    ).toBe('2.2.2.2')
  })

  it('takes the first address of a forwarded list', () => {
    expect(
      readClientIp(headers({ 'x-forwarded-for': ' 3.3.3.3 , 10.0.0.1' })),
    ).toBe('3.3.3.3')
  })

  it('falls back to one shared visitor without a header', () => {
    expect(readClientIp(headers({}))).toBe(UNKNOWN_VISITOR)
  })
})

describe('hashVisitor', () => {
  it('is stable, hex SHA-256, and does not contain the IP', () => {
    const id = hashVisitor('85.105.12.34')
    expect(id).toBe(hashVisitor('85.105.12.34'))
    expect(id).toMatch(/^[0-9a-f]{64}$/)
    expect(id).not.toContain('85.105')
  })

  it('differs between visitors', () => {
    expect(hashVisitor('1.1.1.1')).not.toBe(hashVisitor('1.1.1.2'))
  })

  it('hashes the IP read from the headers', () => {
    expect(getVisitorId(headers({ 'x-real-ip': '2.2.2.2' }))).toBe(
      hashVisitor('2.2.2.2'),
    )
  })
})
