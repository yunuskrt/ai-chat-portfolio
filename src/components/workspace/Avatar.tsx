'use client'

import React from 'react'
import Image from 'next/image'
import { useImageFailed } from '@/hooks/use-image-failed'

type AvatarSize = 'header' | 'chat'

type Props = {
  photo: string
  initials: string
  size?: AvatarSize
}

const PIXELS: Record<AvatarSize, number> = { header: 34, chat: 26 }

const FRAME: Record<AvatarSize, string> = {
  header: 'size-8.5 rounded-md',
  chat: 'size-6.5 rounded-full',
}

// The chat avatar is a transparent illustration on the AI tint
const IMAGE_SURFACE: Record<AvatarSize, string> = {
  header: '',
  chat: 'bg-accent-soft ring-1 ring-line',
}

const Avatar = ({ photo, initials, size = 'header' }: Props) => {
  const [hasFailed, imageEvents] = useImageFailed()
  const frame = FRAME[size]

  return (
    <span aria-hidden className="relative inline-flex shrink-0">
      {hasFailed ? (
        <span
          className={`flex items-center justify-center bg-ink text-xs font-semibold text-pane ${frame}`}
        >
          {initials}
        </span>
      ) : (
        <Image
          {...imageEvents}
          src={photo}
          alt=""
          width={PIXELS[size]}
          height={PIXELS[size]}
          loading="eager"
          className={`object-cover ${frame} ${IMAGE_SURFACE[size]}`}
        />
      )}
      {size === 'header' && (
        <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-pane bg-success" />
      )}
    </span>
  )
}

export default Avatar
