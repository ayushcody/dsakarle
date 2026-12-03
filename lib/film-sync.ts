/**
 * Pure helpers that map film time to tracer frames and chapters. No React, no DOM:
 * shared by the film player, the Stage handoff, the validator and the tests.
 * Relative imports only (runs under tsx, vitest and Next alike).
 */

export interface SyncPoint {
  t: number
  frame: number
}

export interface FilmChapter {
  title: string
  t: number
}

export interface FilmPredictPoint {
  t: number
  frame: number
  tag: string
}

/**
 * The tracer frame on screen at `time`: the last sync entry with `t <= time`.
 * Null when there is no sync, or `time` is before the first entry.
 */
export function frameAt(sync: readonly SyncPoint[] | undefined, time: number): number | null {
  if (!sync || sync.length === 0) return null
  let found: number | null = null
  for (const point of sync) {
    if (point.t <= time + 1e-6) found = point.frame
    else break
  }
  return found
}

/**
 * Where the film first shows `frame` (the reverse handoff, "Watch this part in the film").
 * When the film never shows that exact frame, the last entry for an earlier frame; when it
 * shows nothing earlier either, the first entry. Null without sync.
 */
export function timeOfFrame(sync: readonly SyncPoint[] | undefined, frame: number): number | null {
  if (!sync || sync.length === 0) return null
  const exact = sync.find((p) => p.frame === frame)
  if (exact) return exact.t
  let best: SyncPoint | null = null
  for (const p of sync) if (p.frame < frame && (!best || p.frame >= best.frame)) best = p
  return (best ?? sync[0]).t
}

/** Index of the chapter playing at `time` (the last one with `t <= time`), 0 before the first. */
export function chapterAt(chapters: readonly FilmChapter[], time: number): number {
  let index = 0
  chapters.forEach((c, i) => {
    if (c.t <= time + 1e-6) index = i
  })
  return index
}

/**
 * The predict pause crossed while playing from `from` to `to` (exclusive of `from`,
 * inclusive of `to`), skipping indices in `done`. Jumps longer than `maxGap` seconds are
 * seeks, not playback, and never trigger a pause.
 */
export function predictCrossed(
  predicts: readonly FilmPredictPoint[] | undefined,
  from: number,
  to: number,
  done: ReadonlySet<number>,
  maxGap = 1.5,
): number | null {
  if (!predicts || to <= from || to - from > maxGap) return null
  for (let i = 0; i < predicts.length; i++) {
    const p = predicts[i]
    if (!done.has(i) && p.t > from && p.t <= to) return i
  }
  return null
}

/** `m:ss`, e.g. 84 -> "1:24". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** ISO 8601 duration for JSON-LD, e.g. 84 -> "PT1M24S". */
export function isoDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const rest = s % 60
  return `PT${m > 0 ? `${m}M` : ''}${rest > 0 || m === 0 ? `${rest}S` : ''}`
}

/** "Watch the N-min film": whole minutes, never 0. */
export function filmMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60))
}

/** content/films/<file>.json for a film id (`topic/algo` uses a double underscore). */
export function filmFileName(id: string): string {
  return `${id.replace(/\//g, '__')}.json`
}
