import { describe, expect, test, vi } from 'vitest'
import { revealInStrip } from '@/components/workspace/shared'

const box = (left: number, right: number) =>
  ({ getBoundingClientRect: () => ({ left, right }) }) as unknown as Element

const strip = (left: number, right: number) => {
  const scrollBy = vi.fn()
  const element = {
    getBoundingClientRect: () => ({ left, right }),
    scrollBy,
  } as unknown as Element
  return { element, scrollBy }
}

describe('revealInStrip', () => {
  test('scrolls left by the hidden part of an item cut off on the left', () => {
    const { element, scrollBy } = strip(100, 400)
    revealInStrip(box(60, 160), element)
    expect(scrollBy).toHaveBeenCalledWith({ left: -40 })
  })

  test('scrolls right by the hidden part of an item cut off on the right', () => {
    const { element, scrollBy } = strip(100, 400)
    revealInStrip(box(350, 470), element)
    expect(scrollBy).toHaveBeenCalledWith({ left: 70 })
  })

  test('leaves the strip alone when the item is fully visible', () => {
    const { element, scrollBy } = strip(100, 400)
    revealInStrip(box(150, 300), element)
    expect(scrollBy).not.toHaveBeenCalled()
  })
})
