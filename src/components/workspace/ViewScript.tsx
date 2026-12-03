'use client'

import React from 'react'
import { VIEW_SCRIPT } from '@/lib/layout/view'

type Props = {}

// runnable from the server; inert on the client, so React won't warn
const ViewScript = ({}: Props) => {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: VIEW_SCRIPT }}
    />
  )
}

export default ViewScript
