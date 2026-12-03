'use client'

import React from 'react'
import { useAppliedTheme } from '@/hooks/use-theme-preference'
import { THEME_SCRIPT } from '@/lib/theme/preference'

type Props = {}

// runnable from the server; inert on the client, so React won't warn
const ThemeScript = ({}: Props) => {
  // Always mounted with <html>, so the theme survives a locale switch
  useAppliedTheme()

  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  )
}

export default ThemeScript
