'use client'

import React from 'react'
import Image from 'next/image'
import type { CredentialKind } from '@/components/artifacts/credentials/shared'
import { useImageFailed } from '@/hooks/use-image-failed'

type Props = {
  kind: CredentialKind
  src: string
  alt: string
}

// A certificate page fills the card width; a badge stays a small square
const FRAME: Record<CredentialKind, string> = {
  certificates: 'relative aspect-[297/210] w-full',
  badges: 'relative mx-auto size-28',
}

const SIZES: Record<CredentialKind, string> = {
  certificates: '(min-width: 48rem) 32rem, 100vw',
  badges: '7rem',
}

const CredentialImage = ({ kind, src, alt }: Props) => {
  const [hasFailed, imageEvents] = useImageFailed()

  // A missing image hides its frame instead of showing a broken picture
  if (hasFailed) return null

  return (
    <div className="border-b border-line bg-soft p-4">
      <div className={FRAME[kind]}>
        <Image
          {...imageEvents}
          src={src}
          alt={alt}
          fill
          sizes={SIZES[kind]}
          className="object-contain"
        />
      </div>
    </div>
  )
}

export default CredentialImage
