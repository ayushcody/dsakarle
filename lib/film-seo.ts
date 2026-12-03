/**
 * Search metadata for films: VideoObject JSON-LD (with a Clip per chapter) and the
 * video sitemap. SERVER ONLY. Only films that exist ever produce anything.
 */
import { getLessonMeta } from '@/lib/curriculum';
import type { Film } from '@/lib/content-schema';
import { allFilms } from '@/lib/films';
import { isoDuration } from '@/lib/film-sync';
import { SITE_URL } from '@/lib/site';
import { visualEntries } from '@/lib/visualize';

export function absoluteUrl(url: string): string {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url;
}

/** The page a film belongs to: the algorithm page for a short, the lesson for a lesson film. */
export function filmPagePath(film: Film): string {
  if (film.kind === 'lesson') return `/learn/${film.lesson}`;
  const [topic, algo] = film.id.split('/');
  return `/visualize/${topic}/${algo}`;
}

export function filmTitle(film: Film): string {
  const meta = getLessonMeta(film.lesson);
  if (film.kind === 'lesson') return `${meta?.title ?? film.lesson}: the film`;
  const entry = visualEntries().find((e) => e.tracer === film.id);
  return `${entry?.label ?? film.id} · ${meta?.title ?? film.lesson}, explained`;
}

export function filmDescription(film: Film): string {
  const meta = getLessonMeta(film.lesson);
  const lead = film.transcript[0]?.text ?? '';
  return [meta?.oneLiner, lead].filter(Boolean).join(' ').slice(0, 300);
}

export function videoObject(film: Film): Record<string, unknown> {
  const page = `${SITE_URL}${filmPagePath(film)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: filmTitle(film),
    description: filmDescription(film),
    thumbnailUrl: [absoluteUrl(film.poster.light), absoluteUrl(film.poster.dark)],
    uploadDate: film.updated,
    duration: isoDuration(film.duration),
    contentUrl: absoluteUrl(film.sources.light['1080']),
    inLanguage: 'en',
    hasPart: film.chapters.map((c, i) => ({
      '@type': 'Clip',
      name: c.title,
      startOffset: Math.floor(c.t),
      endOffset: Math.floor(film.chapters[i + 1]?.t ?? film.duration),
      url: `${page}#t=${Math.floor(c.t)}`,
    })),
  };
}

function xml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/** A Google video sitemap for every film that exists, or null when there are none. */
export function videoSitemapXml(): string | null {
  const films = allFilms();
  if (films.length === 0) return null;
  const urls = films.map((film) =>
    [
      '<url>',
      `<loc>${xml(`${SITE_URL}${filmPagePath(film)}`)}</loc>`,
      '<video:video>',
      `<video:thumbnail_loc>${xml(absoluteUrl(film.poster.light))}</video:thumbnail_loc>`,
      `<video:title>${xml(filmTitle(film))}</video:title>`,
      `<video:description>${xml(filmDescription(film))}</video:description>`,
      `<video:content_loc>${xml(absoluteUrl(film.sources.light['1080']))}</video:content_loc>`,
      `<video:duration>${Math.round(film.duration)}</video:duration>`,
      `<video:publication_date>${xml(film.updated)}</video:publication_date>`,
      '</video:video>',
      '</url>',
    ].join('\n'),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
