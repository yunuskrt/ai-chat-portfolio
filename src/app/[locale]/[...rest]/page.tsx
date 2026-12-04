import React from 'react'
import { notFound } from 'next/navigation'

type Props = {}

// Always 404s, so there is no instant shell for Next to validate
export const instant = false

// Any unmatched path under a locale gets the localized not-found page
const CatchAll = ({}: Props) => {
  notFound()
}

export default CatchAll
