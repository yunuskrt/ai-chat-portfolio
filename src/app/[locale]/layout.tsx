import React from 'react'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale } from 'next-intl/server'
import { geistMono, geistSans } from '@/app/fonts'
import { ToastProvider } from '@/components/ui/toast'
import ThemeScript from '@/components/workspace/ThemeScript'
import { routing } from '@/i18n/routing'
import { getPortfolio } from '@/lib/content/load'
import { buildMetadata } from '@/lib/seo/metadata'
import '@/app/globals.css'

type Props = LayoutProps<'/[locale]'>

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }))

export const generateMetadata = async (): Promise<Metadata> => {
  const locale = await getLocale()
  return buildMetadata(getPortfolio(locale).profile, locale)
}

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
      </head>
      <body>
        <NextIntlClientProvider>
          <ToastProvider>
            <div className="isolate">{children}</div>
          </ToastProvider>
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}

export default LocaleLayout
