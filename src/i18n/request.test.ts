import { beforeEach, describe, expect, it, vi } from 'vitest'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import type { Locale } from '@/i18n/locales'

const rootParam = vi.hoisted(() => ({
  locale: undefined as string | undefined,
}))

vi.mock('next/root-params', () => ({ locale: async () => rootParam.locale }))
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}))
vi.mock('next-intl/server', () => ({
  getRequestConfig: (create: unknown) => create,
}))

const { default: requestConfig } = await import('@/i18n/request')

const resolve = (requested?: Locale) =>
  requestConfig({
    locale: requested,
    requestLocale: Promise.resolve(undefined),
  })

describe('request config', () => {
  beforeEach(() => {
    rootParam.locale = undefined
  })

  it('uses the locale root param on the public routes', async () => {
    rootParam.locale = 'tr'
    expect(await resolve()).toEqual({ locale: 'tr', messages: tr })
    rootParam.locale = 'fr'
    expect(await resolve()).toEqual({ locale: 'fr', messages: fr })
  })

  it('falls back to English when there is no locale root param', async () => {
    expect(await resolve()).toEqual({ locale: 'en', messages: en })
  })

  it('prefers an explicitly requested locale', async () => {
    rootParam.locale = 'tr'
    expect(await resolve('fr')).toEqual({ locale: 'fr', messages: fr })
  })

  it('still 404s an unsupported locale', async () => {
    rootParam.locale = 'de'
    await expect(resolve()).rejects.toThrow('NEXT_NOT_FOUND')
  })
})
