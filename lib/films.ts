/**
 * Film manifests (content/films/<id>.json). SERVER ONLY: reads the filesystem.
 *
 * A missing film is `null`, and callers show nothing for it: no Film tab, no card,
 * no JSON-LD, no sitemap entry (the site's honest-status rule).
 *
 * Dev fixtures in content/films-dev/ point at placeholder media from
 * `npm run films:placeholder` and are read ONLY when NODE_ENV is `development` or
 * `test`. A production build never looks in that folder.
 */
import fs from 'fs';
import path from 'path';

import { filmSchema } from './content-schema';
import type { Film } from './content-schema';
import { filmFileName } from './film-sync';

export type { Film } from './content-schema';

/** True only for `next dev` and vitest. Read at call time so tests can stub NODE_ENV. */
export function devFilmsEnabled(): boolean {
  const env = process.env.NODE_ENV;
  return env === 'development' || env === 'test';
}

function filmDirs(): string[] {
  const root = path.join(process.cwd(), 'content');
  const dirs = [path.join(root, 'films')];
  if (devFilmsEnabled()) dirs.push(path.join(root, 'films-dev'));
  return dirs;
}

const cache = new Map<string, Film | null>();

function readFilm(id: string, kind: Film['kind']): Film | null {
  const dirs = filmDirs();
  const key = `${kind}:${id}:${dirs.length}`;
  if (process.env.NODE_ENV === 'production' && cache.has(key)) return cache.get(key) ?? null;

  let found: Film | null = null;
  for (const dir of dirs) {
    const file = path.join(dir, filmFileName(id));
    if (!fs.existsSync(file)) continue;
    try {
      const parsed = filmSchema.safeParse(JSON.parse(fs.readFileSync(file, 'utf8')));
      if (parsed.success && parsed.data.kind === kind && parsed.data.id === id) {
        found = parsed.data;
        break;
      }
      console.error(`[films] ${path.relative(process.cwd(), file)} is not a valid ${kind} film; run npm run validate.`);
    } catch (error) {
      console.error(`[films] could not read ${path.relative(process.cwd(), file)}:`, error);
    }
  }
  cache.set(key, found);
  return found;
}

/** The algorithm short for a tracer (`topic/algo`), or null. */
export function getFilm(tracerId: string): Film | null {
  return readFilm(tracerId, 'short');
}

/** The lesson film for a lesson slug, or null. */
export function getLessonFilm(slug: string): Film | null {
  return readFilm(slug, 'lesson');
}

/** Shorts for a list of tracers, keyed by tracer id; tracers without a film are left out. */
export function getFilms(tracerIds: readonly string[]): Record<string, Film> {
  const out: Record<string, Film> = {};
  for (const id of tracerIds) {
    const film = getFilm(id);
    if (film) out[id] = film;
  }
  return out;
}

/** Every film manifest that exists (for the video sitemap). */
export function allFilms(): Film[] {
  const out: Film[] = [];
  const seen = new Set<string>();
  for (const dir of filmDirs()) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).sort()) {
      if (!name.endsWith('.json')) continue;
      try {
        const parsed = filmSchema.safeParse(JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')));
        if (!parsed.success) continue;
        const key = `${parsed.data.kind}:${parsed.data.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(parsed.data);
      } catch {
        // validate reports it
      }
    }
  }
  return out;
}
