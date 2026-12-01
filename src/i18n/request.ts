import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import { notFound } from 'next/navigation'
import * as rootParams from 'next/root-params'
import en from '@messages/en.json'
import fr from '@messages/fr.json'
import tr from '@messages/tr.json'
import { routing } from '@/i18n/routing'

const MESSAGES = { en, tr, fr }

export default getRequestConfig(async ({ locale: requested }) => {
  // dev routes have no locale root param and are English only
  const locale =
    requested ?? (await rootParams.locale()) ?? routing.defaultLocale
  if (!hasLocale(routing.locales, locale)) notFound()
  return { locale, messages: MESSAGES[locale] }
})
