import { describe, expect, test } from 'vitest'
import { normalizeText } from '@/lib/chat/normalize'

describe('normalizeText', () => {
  test('lowercases Turkish İ and I by locale, then folds ı', () => {
    expect(normalizeText('İLETİŞİM', 'tr')).toBe('iletisim')
    expect(normalizeText('ISPARTA', 'tr')).toBe('isparta')
    expect(normalizeText('AI', 'tr')).toBe('ai')
    expect(normalizeText('ılık', 'tr')).toBe('ilik')
  })

  test('folds a dotted İ the same way outside Turkish', () => {
    expect(normalizeText('İletişim', 'en')).toBe('iletisim')
  })

  test('strips French accents and splits ligatures', () => {
    expect(normalizeText('Expérience à Lyon', 'fr')).toBe('experience a lyon')
    expect(normalizeText('Œuvre', 'fr')).toBe('oeuvre')
    expect(normalizeText('ex æquo', 'fr')).toBe('ex aequo')
    expect(normalizeText('Ça', 'fr')).toBe('ca')
  })

  test('turns punctuation into single spaces and trims', () => {
    expect(normalizeText('  What’s   your\ttech-stack?!  ', 'en')).toBe(
      'what s your tech stack',
    )
    expect(normalizeText('e-mail / CV', 'en')).toBe('e mail cv')
    expect(normalizeText('?!', 'en')).toBe('')
  })

  test('keeps letters and digits from any script', () => {
    expect(normalizeText('Next.js 15', 'en')).toBe('next js 15')
  })

  test('gives a keyword and its typed variants the same form', () => {
    const keyword = normalizeText('iletişim', 'tr')
    ;['İletişim', 'ILETISIM', 'iletisim', 'İLETİŞİM'].forEach((typed) =>
      expect(normalizeText(typed, 'tr')).toBe(keyword),
    )
    const french = normalizeText('expérience', 'fr')
    ;['EXPÉRIENCE', 'experience', 'Expérience'].forEach((typed) =>
      expect(normalizeText(typed, 'fr')).toBe(french),
    )
  })
})
