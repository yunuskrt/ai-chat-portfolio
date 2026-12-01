'use client'

import React from 'react'
import { THEME_SCRIPT } from '@/lib/theme/preference'

type Props = {}

// runnable from the server; inert on the client, so React won't warn
const ThemeScript = ({}: Props) => {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  )
}

export default ThemeScript
