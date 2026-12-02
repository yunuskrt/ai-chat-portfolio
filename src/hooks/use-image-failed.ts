'use client'

import { useCallback, useState } from 'react'

export const useImageFailed = () => {
  const [hasFailed, setHasFailed] = useState(false)

  // an image that failed before hydration never fires onError
  const ref = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setHasFailed(true)
  }, [])

  const onError = useCallback(() => setHasFailed(true), [])

  return [hasFailed, { ref, onError }] as const
}
