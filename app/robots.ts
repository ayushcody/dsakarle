import type { MetadataRoute } from 'next'

import { allFilms } from '@/lib/films'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    // The video sitemap exists only when at least one film does.
    sitemap: allFilms().length > 0 ? [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/sitemap-video.xml`] : `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
