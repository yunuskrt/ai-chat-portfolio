'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import CredentialPreview from '@/components/artifacts/credentials/credential-card/credential-image/CredentialPreview'
import { ASPECT } from '@/components/artifacts/credentials/credential-card/credential-image/styles'
import type { CredentialKind } from '@/components/artifacts/credentials/shared'
import { DialogRoot, DialogTrigger } from '@/components/ui/dialog'
import { useImageFailed } from '@/hooks/use-image-failed'

type Props = {
  kind: CredentialKind
  src: string
  alt: string
  name: string
  caption: string
}

// A certificate page fills the card width; a badge stays a small square
const FRAME: Record<CredentialKind, string> = {
  certificates: `relative block w-full ${ASPECT.certificates}`,
  badges: 'relative mx-auto block size-28',
}

const SIZES: Record<CredentialKind, string> = {
  certificates: '(min-width: 48rem) 32rem, 100vw',
  badges: '7rem',
}

const CredentialImage = ({ kind, src, alt, name, caption }: Props) => {
  const t = useTranslations('artifacts.credentials.preview')
  const [hasFailed, imageEvents] = useImageFailed()

  // A missing image hides its frame instead of showing a broken picture
  if (hasFailed) return null

  return (
    <DialogRoot>
      {/* The card clips overflow, so the focus ring sits inside the edge */}
      <DialogTrigger
        aria-label={t('open', { name })}
        className="block w-full cursor-zoom-in border-b border-line bg-soft p-4 transition-[color,background-color] duration-(--duration-fast) hover:bg-line focus-visible:-outline-offset-2"
      >
        <span className={FRAME[kind]}>
          <Image
            {...imageEvents}
            src={src}
            alt={alt}
            fill
            sizes={SIZES[kind]}
            className="object-contain"
          />
        </span>
      </DialogTrigger>
      <CredentialPreview
        kind={kind}
        src={src}
        alt={alt}
        name={name}
        caption={caption}
      />
    </DialogRoot>
  )
}

export default CredentialImage
