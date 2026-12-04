const IMAGE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
}

export const getImageType = (path: string): string => {
  const extension = path.split('.').pop()?.toLowerCase() ?? ''
  const type = IMAGE_TYPES[extension]
  if (!type) throw new Error(`OG image: unsupported image type ${path}`)
  return type
}

export const toImageDataUrl = (path: string, data: Uint8Array): string =>
  `data:${getImageType(path)};base64,${Buffer.from(data).toString('base64')}`
