import React from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale } from 'next-intl/server'
import { geistMono, geistSans } from '@/app/fonts'
import { ToastProvider } from '@/components/ui/toast'
import ThemeScript from '@/components/workspace/ThemeScript'
import ViewScript from '@/components/workspace/ViewScript'
import { routing } from '@/i18n/routing'
import '@/app/globals.css'

type Props = LayoutProps<'/[locale]'>

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }))

const LocaleLayout = async ({ children }: Props) => {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <ViewScript />
      </head>
      <body>
        <NextIntlClientProvider>
          <ToastProvider>
            <div className="isolate">{children}</div>
          </ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

export default LocaleLayout
