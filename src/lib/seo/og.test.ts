import { describe, expect, test } from 'vitest'
import { getPortfolio } from '@/lib/content/load'
import { getImageType, toImageDataUrl } from '@/lib/seo/og'

describe('getImageType', () => {
  test.each([
    ['/profile-photo.jpeg', 'image/jpeg'],
    ['/photo.jpg', 'image/jpeg'],
    ['/photo.PNG', 'image/png'],
  ])('%s is %s', (path, type) => {
    expect(getImageType(path)).toBe(type)
  })

  test.each(['/photo.webp', '/photo.svg', '/photo'])(
    'rejects %s, which next/og cannot embed',
    (path) => {
      expect(() => getImageType(path)).toThrow(/unsupported image type/)
    },
  )

  test('accepts the profile photo in the content', () => {
    const { photo } = getPortfolio('en').profile
    expect(() => getImageType(photo)).not.toThrow()
  })
})

describe('toImageDataUrl', () => {
  test('encodes the bytes as a base64 data URL', () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47])
    expect(toImageDataUrl('/a.png', bytes)).toBe(
      'data:image/png;base64,iVBORw==',
    )
  })
})
