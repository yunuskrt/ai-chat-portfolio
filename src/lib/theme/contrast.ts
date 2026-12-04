type Rgb = [number, number, number]

export type ThemeTokens = Record<string, string>

const HEX_COLOUR = /^#?([0-9a-f]{6})$/i
const TOKEN = /--yk-([a-z-]+):\s*(#[0-9a-f]{6})\b/gi
const ROOT_BLOCK = ':root {'
const DARK_BLOCK = '@variant dark {'

// WCAG 2 relative luminance constants
const LINEAR_THRESHOLD = 0.03928
const LINEAR_SLOPE = 12.92
const GAMMA_OFFSET = 0.055
const GAMMA = 2.4
const LUMINANCE_WEIGHTS: Rgb = [0.2126, 0.7152, 0.0722]
const FLARE = 0.05
const CHANNEL_MAX = 255
const HEX_RADIX = 16

const toRgb = (hex: string): Rgb => {
  const match = HEX_COLOUR.exec(hex.trim())
  if (!match) throw new Error(`Not a 6-digit hex colour: ${hex}`)
  const value = match[1]
  return [0, 2, 4].map(
    (start) => parseInt(value.slice(start, start + 2), HEX_RADIX) / CHANNEL_MAX,
  ) as Rgb
}

const toHex = (rgb: Rgb) =>
  `#${rgb
    .map((channel) =>
      Math.round(channel * CHANNEL_MAX)
        .toString(HEX_RADIX)
        .padStart(2, '0'),
    )
    .join('')}`

const toLinear = (channel: number) =>
  channel <= LINEAR_THRESHOLD
    ? channel / LINEAR_SLOPE
    : ((channel + GAMMA_OFFSET) / (1 + GAMMA_OFFSET)) ** GAMMA

const luminance = (hex: string) =>
  toRgb(hex).reduce(
    (sum, channel, index) => sum + toLinear(channel) * LUMINANCE_WEIGHTS[index],
    0,
  )

export const contrastRatio = (foreground: string, background: string) => {
  const a = luminance(foreground)
  const b = luminance(background)
  return (Math.max(a, b) + FLARE) / (Math.min(a, b) + FLARE)
}

// The colour seen when the foreground is drawn at the given opacity
export const blend = (
  foreground: string,
  background: string,
  alpha: number,
) => {
  const top = toRgb(foreground)
  const bottom = toRgb(background)
  return toHex(
    top.map(
      (channel, index) => channel * alpha + bottom[index] * (1 - alpha),
    ) as Rgb,
  )
}

const closingBrace = (css: string, open: number) => {
  let depth = 0
  for (let index = open; index < css.length; index++) {
    if (css[index] === '{') depth++
    if (css[index] === '}' && --depth === 0) return index
  }
  throw new Error('Unbalanced braces in theme CSS')
}

const collectTokens = (css: string): ThemeTokens =>
  Object.fromEntries(
    Array.from(css.matchAll(TOKEN), ([, name, value]) => [
      name,
      value.toLowerCase(),
    ]),
  )

export const readThemeTokens = (css: string) => {
  const rootStart = css.indexOf(ROOT_BLOCK)
  const darkStart = css.indexOf(DARK_BLOCK, rootStart)
  if (rootStart < 0 || darkStart < 0)
    throw new Error('Theme CSS has no :root block with @variant dark')
  const darkEnd = closingBrace(css, darkStart + DARK_BLOCK.length - 1)
  return {
    light: collectTokens(css.slice(rootStart, darkStart)),
    dark: collectTokens(css.slice(darkStart, darkEnd)),
  }
}
