import Link from 'next/link';

import { ThemedPoster } from '@/components/film/LessonFilmCard';
import { Button, cn, focusRing } from '@/components/ui';
import { LESSONS } from '@/lib/curriculum';
import { formatClock } from '@/lib/film-sync';
import { getLessonFilm } from '@/lib/films';

import { Reveal } from './Reveal';

/** Four lesson films from across the curriculum, plus a link to all of them. Server component. */
const PICKS = ['arrays', 'sliding-window', 'graphs', 'dynamic-programming'];

export function FilmsTeaser() {
  const films = LESSONS.flatMap((lesson) => {
    const film = getLessonFilm(lesson.slug);
    return film ? [{ lesson, film }] : [];
  });
  if (films.length === 0) return null;
  const picks = PICKS.flatMap((slug) => films.filter(({ lesson }) => lesson.slug === slug));

  return (
    <section aria-labelledby="films-title" className="border-t border-rule">
      <Reveal>
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 md:py-16 lg:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[40rem]">
              <h2 id="films-title" className="t-h2 text-ink">
                Every lesson has a film
              </h2>
              <p className="t-body mt-2 text-ink-2">
                {films.length} short narrated stories, one per lesson. Watch the idea first, then pause and step through
                it on the Stage from that exact moment.
              </p>
            </div>
            <Button href="/films" variant="secondary" size="md" trailingIcon="→" className="self-start md:self-auto">
              All {films.length} films
            </Button>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {picks.map(({ lesson, film }) => (
              <li key={lesson.slug}>
                <Link
                  href={`/learn/${lesson.slug}#lesson-film`}
                  className={cn('group block rounded-card', focusRing)}
                >
                  <span className="relative block aspect-video overflow-hidden rounded-card border border-rule bg-paper transition-colors duration-150 group-hover:border-rule-strong">
                    <ThemedPoster poster={film.poster} className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute bottom-2 right-2 rounded-pill border border-rule bg-paper-raised px-2 py-0.5 text-[12px] font-medium tabular-nums text-ink-2">
                      {formatClock(film.duration)}
                    </span>
                  </span>
                  <span className="mt-2 block text-[15px] font-semibold leading-6 text-ink">{lesson.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
