import { describe, expect, it } from 'vitest'
import { durationMs } from '@/lib/motion'

describe('durationMs', () => {
  it('reads milliseconds and seconds', () => {
    expect(durationMs('240ms')).toBe(240)
    expect(durationMs('.24s')).toBe(240)
    expect(durationMs(' 0.08s ')).toBe(80)
    expect(durationMs('1.2s')).toBe(1200)
  })

  it('treats missing or broken values as no duration', () => {
    expect(durationMs('')).toBe(0)
    expect(durationMs('fast')).toBe(0)
  })
})
