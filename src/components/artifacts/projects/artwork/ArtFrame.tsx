import React, { type ReactNode } from 'react'
import {
  ART_STROKE_WIDTH,
  ART_VIEWBOX,
} from '@/components/artifacts/projects/artwork/shared'

type Props = {
  children: ReactNode
}

const ArtFrame = ({ children }: Props) => {
  return (
    <svg
      viewBox={ART_VIEWBOX}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
      fill="none"
      strokeWidth={ART_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block size-full"
    >
      {children}
    </svg>
  )
}

export default ArtFrame
