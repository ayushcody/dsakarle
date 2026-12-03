import type { Film } from '@/lib/content-schema';
import { videoObject } from '@/lib/film-seo';

/** VideoObject JSON-LD for the films on a page. Renders nothing when there are none. */
export function FilmJsonLd({ films }: { films: ReadonlyArray<Film | null | undefined> }) {
  const present = films.filter((f): f is Film => Boolean(f));
  if (present.length === 0) return null;
  const data = present.length === 1 ? videoObject(present[0]) : present.map(videoObject);
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be inline; `<` is escaped so the payload cannot close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
