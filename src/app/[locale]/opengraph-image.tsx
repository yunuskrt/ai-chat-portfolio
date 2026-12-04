import React from 'react'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { hasLocale } from 'next-intl'
import { cacheLife } from 'next/cache'
import { notFound } from 'next/navigation'
import { ImageResponse } from 'next/og'
import OgCard, { OG_FONT_MONO, OG_FONT_SANS } from '@/components/seo/OgCard'
import type { Locale } from '@/i18n/locales'
import { routing } from '@/i18n/routing'
import { getPortfolio } from '@/lib/content/load'
import { buildTitle } from '@/lib/seo/metadata'
import { toImageDataUrl } from '@/lib/seo/og'
import { SITE_URL } from '@/lib/seo/site'

type Props = {
  params: Promise<{ locale: string }>
}

const OG_SIZE = { width: 1200, height: 630 }
const OG_CONTENT_TYPE = 'image/png'
const OG_IMAGE_ID = 'card'

const readPhoto = async (path: string) =>
  toImageDataUrl(path, await readFile(join(process.cwd(), 'public', path)))

// Module scope for Cache Components; literal paths so tracing is narrow
const [GEIST_REGULAR, GEIST_SEMIBOLD, GEIST_MONO, PHOTO] = await Promise.all([
  readFile(
    join(
      process.cwd(),
      'node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf',
    ),
  ),
  readFile(
    join(
      process.cwd(),
      'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf',
    ),
  ),
  readFile(
    join(
      process.cwd(),
      'node_modules/geist/dist/fonts/geist-mono/GeistMono-Regular.ttf',
    ),
  ),
  readPhoto(getPortfolio(routing.defaultLocale).profile.photo),
])

const resolveLocale = async (params: Props['params']) => {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  return locale
}

type MetadataProps = {
  params: { locale?: string }
}

export const generateImageMetadata = ({ params }: MetadataProps) => {
  // Static params collection passes no locale and reads only the ids
  const locale = hasLocale(routing.locales, params.locale)
    ? params.locale
    : routing.defaultLocale
  const { profile } = getPortfolio(locale)
  return [
    {
      id: OG_IMAGE_ID,
      alt: buildTitle(profile),
      size: OG_SIZE,
      contentType: OG_CONTENT_TYPE,
    },
  ]
}

// ImageResponse does its own IO, so the PNG is rendered in a cached helper
const renderCard = async (locale: Locale): Promise<Uint8Array<ArrayBuffer>> => {
  'use cache'
  cacheLife('max')
  const { profile } = getPortfolio(locale)

  const image = new ImageResponse(
    <OgCard
      name={profile.name}
      headline={profile.headline}
      role={profile.role}
      site={new URL(SITE_URL).host}
      photo={PHOTO}
    />,
    {
      ...OG_SIZE,
      fonts: [
        { name: OG_FONT_SANS, data: GEIST_REGULAR, weight: 400 },
        { name: OG_FONT_SANS, data: GEIST_SEMIBOLD, weight: 600 },
        { name: OG_FONT_MONO, data: GEIST_MONO, weight: 400 },
      ],
    },
  )
  return new Uint8Array(await image.arrayBuffer())
}

const OpengraphImage = async ({ params }: Props) => {
  const png = await renderCard(await resolveLocale(params))
  return new Response(png, { headers: { 'Content-Type': OG_CONTENT_TYPE } })
}

export default OpengraphImage
