import type { MetadataRoute } from 'next'
import { LOCALES } from '@/i18n/locales'
import { buildLanguages, localePath } from '@/lib/seo/alternates'
import { absoluteUrl } from '@/lib/seo/site'

const sitemap = (): MetadataRoute.Sitemap =>
  LOCALES.map((locale) => ({
    url: absoluteUrl(localePath(locale)),
    alternates: { languages: buildLanguages(absoluteUrl) },
  }))

export default sitemap
