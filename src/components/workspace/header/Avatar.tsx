'use client'

import React, { useState } from 'react'
import Image from 'next/image'

type Props = {
  photo: string
  initials: string
}

const AVATAR_SIZE = 34

const Avatar = ({ photo, initials }: Props) => {
  const [hasFailed, setHasFailed] = useState(false)

  // an image that failed before hydration never fires onError
  const checkLoaded = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setHasFailed(true)
  }

  return (
    <span aria-hidden className="relative inline-flex size-8.5 shrink-0">
      {hasFailed ? (
        <span className="flex size-full items-center justify-center rounded-md bg-ink text-xs font-semibold text-pane">
          {initials}
        </span>
      ) : (
        <Image
          ref={checkLoaded}
          src={photo}
          alt=""
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
          loading="eager"
          onError={() => setHasFailed(true)}
          className="size-full rounded-md object-cover"
        />
      )}
      <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-pane bg-success" />
    </span>
  )
}

export default Avatar
