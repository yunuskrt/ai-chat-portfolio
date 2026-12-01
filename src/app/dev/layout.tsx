import React from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { geistMono, geistSans } from '@/app/fonts'
import ThemeScript from '@/components/workspace/ThemeScript'
import '@/app/globals.css'

type Props = LayoutProps<'/dev'>

const DevLayout = ({ children }: Props) => {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <NextIntlClientProvider>
          <div className="isolate">{children}</div>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

export default DevLayout
