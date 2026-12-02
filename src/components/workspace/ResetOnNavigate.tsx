'use client'

import React, { Fragment, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'

type Props = {
  children: ReactNode
}

// Activity keeps visited pages alive; a link click restarts, Back restores
const ResetOnNavigate = ({ children }: Props) => {
  const { bfcacheId } = useRouter()

  return <Fragment key={bfcacheId}>{children}</Fragment>
}

export default ResetOnNavigate
