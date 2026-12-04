import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/seo/site'

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: '*', allow: '/', disallow: '/dev' },
  sitemap: absoluteUrl('/sitemap.xml'),
})

export default robots
