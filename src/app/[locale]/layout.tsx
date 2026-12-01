import React from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import '@/app/globals.css'

type Props = LayoutProps<'/[locale]'>

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }))

const LocaleLayout = async ({ children }: Props) => {
  const locale = await getLocale()

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  )
}

export default LocaleLayout
