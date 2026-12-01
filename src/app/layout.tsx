import React from 'react'
import '@/app/globals.css'

type Props = LayoutProps<'/'>

const RootLayout = ({ children }: Props) => {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

export default RootLayout
