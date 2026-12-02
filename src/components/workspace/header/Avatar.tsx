'use client'

import React from 'react'
import Image from 'next/image'
import { useImageFailed } from '@/hooks/use-image-failed'

type Props = {
  photo: string
  initials: string
}

const AVATAR_SIZE = 34

const Avatar = ({ photo, initials }: Props) => {
  const [hasFailed, imageEvents] = useImageFailed()

  return (
    <span aria-hidden className="relative inline-flex size-8.5 shrink-0">
      {hasFailed ? (
        <span className="flex size-full items-center justify-center rounded-md bg-ink text-xs font-semibold text-pane">
          {initials}
        </span>
      ) : (
        <Image
          {...imageEvents}
          src={photo}
          alt=""
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
          loading="eager"
          className="size-full rounded-md object-cover"
        />
      )}
      <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-pane bg-success" />
    </span>
  )
}

export default Avatar
