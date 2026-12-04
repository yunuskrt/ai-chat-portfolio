import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { blend, contrastRatio, readThemeTokens } from '@/lib/theme/contrast'

const AA_TEXT = 4.5
const AA_NON_TEXT = 3

const TEXT_PAIRS: [string, string][] = [
  ['ink', 'ground'],
  ['ink', 'pane'],
  ['ink', 'card'],
  ['ink', 'soft'],
  ['muted', 'ground'],
  ['muted', 'pane'],
  ['muted', 'card'],
  ['muted', 'soft'],
  ['accent-text', 'pane'],
  ['accent-text', 'soft'],
  ['accent-text', 'accent-soft'],
  ['on-accent', 'accent'],
  ['pane', 'ink'],
  ['success-text', 'pane'],
  ['success-text', 'success-soft'],
]

// Hover fills drawn with opacity over the pane: [fg, fill, alpha, minimum]
const HOVER_PAIRS: [string, string, number, number][] = [
  ['pane', 'ink', 0.85, AA_TEXT],
  // The send button shows only an arrow icon: non-text contrast applies
  ['on-accent', 'accent', 0.9, AA_NON_TEXT],
]

const FOCUS_RING_PAIRS: [string, string][] = [
  ['accent', 'ground'],
  ['accent', 'pane'],
]

describe('contrastRatio', () => {
  test('black on white is 21:1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })

  test('#777777 on white is just under AA', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })

  test('is symmetric', () => {
    expect(contrastRatio('#c2410c', '#f6f5f2')).toBe(
      contrastRatio('#f6f5f2', '#c2410c'),
    )
  })

  test('rejects anything but a 6-digit hex colour', () => {
    expect(() => contrastRatio('#fff', '#000000')).toThrow()
  })

  test('accepts upper case and a missing #', () => {
    expect(contrastRatio('FFFFFF', '#000000')).toBeCloseTo(21, 5)
  })
})

describe('blend', () => {
  test('full opacity keeps the foreground', () => {
    expect(blend('#c2410c', '#ffffff', 1)).toBe('#c2410c')
  })

  test('zero opacity keeps the background', () => {
    expect(blend('#c2410c', '#ffffff', 0)).toBe('#ffffff')
  })

  test('half opacity sits between the two', () => {
    expect(blend('#000000', '#ffffff', 0.5)).toBe('#808080')
  })
})

describe('readThemeTokens', () => {
  const css = `
    :root {
      --yk-ink: #111111;
      --yk-scrim: rgb(0 0 0 / 0.4);
      @variant dark {
        --yk-ink: #EEEEEE;
      }
    }
    .other { --yk-ink: #999999; }
  `

  test('splits light and dark hex tokens and skips other values', () => {
    expect(readThemeTokens(css)).toEqual({
      light: { ink: '#111111' },
      dark: { ink: '#eeeeee' },
    })
  })

  test('throws without a dark block', () => {
    expect(() => readThemeTokens(':root { --yk-ink: #111111; }')).toThrow()
  })

  test('reads past a nested block inside the dark block', () => {
    const nested = `:root {
      --yk-ink: #111111;
      @variant dark {
        .x { color: red; }
        --yk-ink: #eeeeee;
      }
      --yk-muted: #666666;
    }`
    expect(readThemeTokens(nested).dark).toEqual({ ink: '#eeeeee' })
  })

  test('throws on an unclosed dark block', () => {
    expect(() =>
      readThemeTokens(':root { --yk-ink: #111111; @variant dark { '),
    ).toThrow()
  })
})

describe('theme contrast in globals.css', () => {
  const themes = readThemeTokens(readFileSync('src/app/globals.css', 'utf8'))

  describe.each(Object.entries(themes))('%s', (_, tokens) => {
    const ratio = (foreground: string, background: string) => {
      expect(tokens[foreground], `--yk-${foreground}`).toBeDefined()
      expect(tokens[background], `--yk-${background}`).toBeDefined()
      return contrastRatio(tokens[foreground], tokens[background])
    }

    test.each(TEXT_PAIRS)(
      '%s on %s meets AA text',
      (foreground, background) => {
        expect(ratio(foreground, background)).toBeGreaterThanOrEqual(AA_TEXT)
      },
    )

    test.each(HOVER_PAIRS)(
      '%s on hovered %s (%s opacity) meets %s:1',
      (foreground, fill, alpha, minimum) => {
        const shown = blend(tokens[fill], tokens.pane, alpha)
        expect(contrastRatio(tokens[foreground], shown)).toBeGreaterThanOrEqual(
          minimum,
        )
      },
    )

    test.each(FOCUS_RING_PAIRS)(
      'focus ring %s on %s meets AA non-text',
      (foreground, background) => {
        expect(ratio(foreground, background)).toBeGreaterThanOrEqual(
          AA_NON_TEXT,
        )
      },
    )
  })
})
