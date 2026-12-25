import fs from 'fs';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { checkFilm, filmSchema, lessonV2Schema } from '@/lib/content-schema';
import type { Film, FilmContext } from '@/lib/content-schema';
import {
  chapterAt,
  filmFileName,
  filmMinutes,
  formatClock,
  frameAt,
  isoDuration,
  predictCrossed,
  timeOfFrame,
} from '@/lib/film-sync';
import maxSumK from '@/lib/tracers/sliding-window/max-sum-k';
import type { LessonV2 } from '@/types/learning';

const ROOT = path.resolve(__dirname, '..');
const lesson = lessonV2Schema.parse(
  JSON.parse(fs.readFileSync(path.join(ROOT, 'content/topics/sliding-window.json'), 'utf8')),
) as LessonV2;
const guided = maxSumK.run(maxSumK.input.presets[0].value).frames;

const ctx: FilmContext = {
  lesson: (slug) => (slug === 'sliding-window' ? lesson : null),
  guidedRun: (tracer, preset) => (tracer === 'sliding-window/max-sum-k' && preset === 0 ? guided : null),
};

function fixture(name: string): Film {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'content/films-dev', name), 'utf8')) as Film;
}

const short = fixture('sliding-window__max-sum-k.json');
const lessonFilm = fixture('sliding-window.json');
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const rules = (raw: unknown, file = 'sliding-window__max-sum-k') => checkFilm(file, raw, ctx).map((i) => i.rule);

describe('film schema', () => {
  it('accepts both dev fixtures', () => {
    expect(filmSchema.safeParse(short).success).toBe(true);
    expect(filmSchema.safeParse(lessonFilm).success).toBe(true);
  });

  it('rejects unknown keys, bad URLs and a missing theme', () => {
    expect(filmSchema.safeParse({ ...short, extra: 1 }).success).toBe(false);
    const bad = clone(short);
    bad.poster.light = 'http://insecure.example/poster.webp';
    expect(filmSchema.safeParse(bad).success).toBe(false);
    const noDark = clone(short) as unknown as { sources: Record<string, unknown> };
    delete noDark.sources.dark;
    expect(filmSchema.safeParse(noDark).success).toBe(false);
  });

  it('reports schema problems through checkFilm', () => {
    expect(rules({ id: 'x' })).toContain('film-schema');
  });
});

describe('film rules', () => {
  it('passes the fixtures (sync and predicts are real frames of the guided run)', () => {
    expect(checkFilm('sliding-window__max-sum-k', short, ctx)).toEqual([]);
    expect(checkFilm('sliding-window', lessonFilm, ctx)).toEqual([]);
  });

  it('every fixture sync frame shows the frame the transcript reads out', () => {
    for (const s of short.sync ?? []) {
      const line = short.transcript.find((l) => l.t === s.t);
      expect(line?.text).toBe(guided[s.frame].say);
    }
  });

  it('flags a chapter that starts at or after the end', () => {
    const f = clone(short);
    f.chapters[3].t = f.duration;
    expect(rules(f)).toContain('film-time');
  });

  it('flags a sync frame missing from the guided run', () => {
    const f = clone(short);
    f.sync!.push({ t: 35, frame: guided.length });
    expect(rules(f)).toContain('film-sync');
  });

  it('flags a predict tag the track does not ask', () => {
    const f = clone(short);
    f.predicts![0].tag = 'which-half';
    expect(rules(f)).toContain('film-predict');
  });

  it('flags a predict on a frame without that question', () => {
    const f = clone(short);
    f.predicts![0].frame = 5; // frame 5 has no predict
    expect(rules(f)).toContain('film-predict');
  });

  it('flags a file name that does not match the id', () => {
    expect(rules(short, 'max-sum-k')).toContain('film-id');
  });

  it('flags an unknown lesson and a tracer the lesson does not use', () => {
    expect(rules({ ...clone(short), lesson: 'nope' })).toContain('film-lesson');
    const f = clone(short);
    f.id = 'sliding-window/min-len-target';
    expect(rules(f, 'sliding-window__min-len-target')).toContain('film-track');
  });

  it('flags picture hotspots that are not callouts', () => {
    const f = clone(lessonFilm);
    f.picture![0].target = 'cell:9';
    expect(rules(f, 'sliding-window')).toContain('film-picture');
  });
});

describe('sync lookup', () => {
  const sync = [
    { t: 1, frame: 0 },
    { t: 3, frame: 1 },
    { t: 5, frame: 3 },
  ];

  it('frameAt picks the last entry with t <= time', () => {
    expect(frameAt(sync, 0.5)).toBeNull();
    expect(frameAt(sync, 1)).toBe(0);
    expect(frameAt(sync, 4.99)).toBe(1);
    expect(frameAt(sync, 5)).toBe(3);
    expect(frameAt(sync, 99)).toBe(3);
    expect(frameAt(undefined, 3)).toBeNull();
  });

  it('timeOfFrame finds the first time a frame shows, or the nearest earlier one', () => {
    expect(timeOfFrame(sync, 1)).toBe(3);
    expect(timeOfFrame(sync, 2)).toBe(3);
    expect(timeOfFrame(sync, 9)).toBe(5);
    expect(timeOfFrame([], 1)).toBeNull();
  });

  it('round-trips on the fixture: the frame at a sync time is that sync frame', () => {
    for (const s of short.sync ?? []) expect(frameAt(short.sync, s.t)).toBe(s.frame);
  });

  it('chapterAt, predictCrossed and formatting', () => {
    expect(chapterAt(short.chapters, 0)).toBe(0);
    expect(chapterAt(short.chapters, 12)).toBe(1);
    expect(chapterAt(short.chapters, 35)).toBe(3);
    const p = short.predicts!;
    expect(predictCrossed(p, p[0].t - 0.2, p[0].t + 0.05, new Set())).toBe(0);
    expect(predictCrossed(p, p[0].t - 0.2, p[0].t + 0.05, new Set([0]))).toBeNull();
    expect(predictCrossed(p, 0, 30, new Set())).toBeNull(); // a seek, not playback
    expect(formatClock(84)).toBe('1:24');
    expect(formatClock(5.9)).toBe('0:05');
    expect(isoDuration(84)).toBe('PT1M24S');
    expect(isoDuration(60)).toBe('PT1M');
    expect(isoDuration(36)).toBe('PT36S');
    expect(filmMinutes(36)).toBe(1);
    expect(filmMinutes(250)).toBe(4);
    expect(filmFileName('sliding-window/max-sum-k')).toBe('sliding-window__max-sum-k.json');
  });
});

describe('lib/films gating', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('reads the dev fixtures under NODE_ENV=test', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    const films = await import('@/lib/films');
    expect(films.getFilm('sliding-window/max-sum-k')?.id).toBe('sliding-window/max-sum-k');
    expect(films.getLessonFilm('sliding-window')?.kind).toBe('lesson');
  });

  it('never reads content/films-dev in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const films = await import('@/lib/films');
    expect(films.devFilmsEnabled()).toBe(false);
    // No real films are published yet, so production sees none at all.
    const real = path.join(ROOT, 'content/films');
    const published = fs.existsSync(real) ? fs.readdirSync(real).filter((n) => n.endsWith('.json')) : [];
    if (!published.includes('sliding-window__max-sum-k.json')) expect(films.getFilm('sliding-window/max-sum-k')).toBeNull();
    if (!published.includes('sliding-window.json')) expect(films.getLessonFilm('sliding-window')).toBeNull();
    for (const film of films.allFilms()) expect(JSON.stringify(film)).not.toContain('/films-dev/');
  });

  it('returns null for a tracer without a film', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    const films = await import('@/lib/films');
    // Every real algorithm has a film now, so the missing one is made up.
    expect(films.getFilm('arrays/no-such-algo')).toBeNull();
    const found = films.getFilms(['arrays/no-such-algo', 'sliding-window/max-sum-k']);
    expect(found).toHaveProperty(['sliding-window/max-sum-k']);
    expect(found).not.toHaveProperty(['arrays/no-such-algo']);
  });
});

describe('film SEO', () => {
  it('builds a VideoObject with a Clip per chapter and absolute URLs', async () => {
    const { videoObject } = await import('@/lib/film-seo');
    const data = videoObject(short) as { duration: string; contentUrl: string; hasPart: Array<{ startOffset: number; endOffset: number; url: string }> };
    expect(data.duration).toBe('PT36S');
    expect(data.contentUrl).toMatch(/^https:\/\//);
    expect(data.hasPart).toHaveLength(short.chapters.length);
    expect(data.hasPart[1]).toMatchObject({ startOffset: 11, endOffset: 23 });
    expect(data.hasPart[1].url).toMatch(/\/visualize\/sliding-window\/max-sum-k#t=11$/);
  });

  it('has no video sitemap when no film exists', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    const real = path.join(ROOT, 'content/films');
    const published = fs.existsSync(real) ? fs.readdirSync(real).filter((n) => n.endsWith('.json')) : [];
    const { videoSitemapXml } = await import('@/lib/film-seo');
    if (published.length === 0) expect(videoSitemapXml()).toBeNull();
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
