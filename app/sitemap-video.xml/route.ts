import { videoSitemapXml } from '@/lib/film-seo';

// Next 14's MetadataRoute.Sitemap has no video fields (its serializer drops them), so the
// film entries live in their own video sitemap, listed in robots.txt only when films exist.
export const dynamic = 'force-static';

export function GET() {
  const body = videoSitemapXml();
  if (!body) return new Response('Not found', { status: 404 });
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
