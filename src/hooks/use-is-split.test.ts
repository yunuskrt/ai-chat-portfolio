import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { SPLIT_QUERY } from '@/hooks/use-is-split'

describe('SPLIT_QUERY', () => {
  test('matches the --container-split token in globals.css', () => {
    const css = readFileSync('src/app/globals.css', 'utf8')
    const token = css.match(/--container-split:\s*([^;]+);/)?.[1].trim()
    expect(token).toBeDefined()
    expect(SPLIT_QUERY).toBe(`(min-width: ${token})`)
  })
})
