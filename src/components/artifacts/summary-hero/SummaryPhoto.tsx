'use client'

import React from 'react'
import Image from 'next/image'
import { useImageFailed } from '@/hooks/use-image-failed'

type Props = {
  photo: string
}

// Largest rendered size: the wide artifact view
const PHOTO_SIZE = 168

const SummaryPhoto = ({ photo }: Props) => {
  const [hasFailed, imageEvents] = useImageFailed()

  if (hasFailed) return null

  return (
    <Image
      {...imageEvents}
      src={photo}
      alt=""
      width={PHOTO_SIZE}
      height={PHOTO_SIZE}
      className="size-18 shrink-0 rounded-2xl object-cover @card:size-32 @two-col/column:size-42"
    />
  )
}

export default SummaryPhoto
