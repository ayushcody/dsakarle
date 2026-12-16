import type { Metadata } from 'next';
import Link from 'next/link';

import { ThemedPoster } from '@/components/film/LessonFilmCard';
import { cn, focusRing } from '@/components/ui';
import { PATHS, pathLessons } from '@/lib/curriculum';
import { filmMinutes, formatClock } from '@/lib/film-sync';
import { getLessonFilm } from '@/lib/films';

export const metadata: Metadata = {
  title: 'Films | DSA Karle',
  description:
    'A narrated film for every DSA Karle lesson: arrays to dynamic programming, each told as one story and synced to the step-through Stage.',
};

export default function FilmsPage() {
  const paths = PATHS.map((path) => ({
    path,
    films: pathLessons(path.id).flatMap((lesson) => {
      const film = getLessonFilm(lesson.slug);
      return film ? [{ lesson, film }] : [];
    }),
  })).filter((group) => group.films.length > 0);

  const all = paths.flatMap((group) => group.films);
  const totalMinutes = Math.round(all.reduce((sum, { film }) => sum + film.duration, 0) / 60);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-8">
      <header className="max-w-[44rem]">
        <h1 className="t-h1 text-ink">Films</h1>
        <p className="t-body mt-3 text-ink-2">
          {all.length} narrated films, about {Math.round(totalMinutes / 60 * 10) / 10} hours in all. Each one tells a lesson
          as a single story, then hands you back to the Stage so you can step through it yourself.
        </p>
      </header>

      {paths.map(({ path, films }) => (
        <section key={path.id} aria-labelledby={`films-${path.id}`} className="mt-12 md:mt-14">
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
            <h2 id={`films-${path.id}`} className="t-h3 text-ink">
              {path.title}
            </h2>
            <Link
              href={`/paths/${path.id}`}
              className={cn('rounded-cell text-[14px] font-medium text-coral-ink hover:underline', focusRing)}
            >
              Path overview →
            </Link>
          </div>

          <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {films.map(({ lesson, film }) => (
              <li key={lesson.slug}>
                <Link
                  href={`/learn/${lesson.slug}#lesson-film`}
                  className={cn(
                    'group flex h-full flex-col overflow-hidden rounded-card border border-rule bg-paper-raised transition-colors duration-150 hover:border-rule-strong',
                    focusRing,
                  )}
                >
                  <span className="relative block aspect-video overflow-hidden border-b border-rule bg-paper">
                    <ThemedPoster
                      poster={film.poster}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <span className="absolute bottom-2 right-2 rounded-pill border border-rule bg-paper-raised px-2 py-0.5 text-[12px] font-medium tabular-nums text-ink-2">
                      {formatClock(film.duration)}
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-4">
                    <span className="text-[16px] font-semibold leading-6 text-ink">{lesson.title}</span>
                    <span className="mt-1 text-[14px] leading-5 text-ink-2">{lesson.oneLiner}</span>
                    <span className="mt-3 text-[13px] leading-5 text-ink-3">
                      {filmMinutes(film.duration)} min · {film.chapters.length} chapters
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
