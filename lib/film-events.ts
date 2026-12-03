/**
 * Window events that tie a lesson page's film pieces together without prop drilling
 * across server-rendered sections: the explorable picture and the Hook film card ask the
 * Watch section's Stage to step through a frame, and the picture asks the Hook card to
 * open the lesson film at a chapter.
 */

/** Ask the lesson Stage to show a frame in "Watch it run" (or switch to "Try your own"). */
export const STAGE_GOTO_EVENT = 'dsakarle:stage-goto'
export interface StageGotoDetail {
  /** Track id; omitted = keep the current track. */
  track?: string
  /** Frame of the guided run; omitted = the start. */
  frame?: number
  mode?: 'guided' | 'playground'
}

/** Ask the lesson film card to open (and play) the film at a chapter. */
export const FILM_OPEN_EVENT = 'dsakarle:film-open'
export interface FilmOpenDetail {
  chapter?: number
}

export function emit<T>(name: string, detail: T): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<T>(name, { detail }))
}

/** Scroll a section into view, honouring reduced motion. */
export function scrollToSection(id: string): void {
  if (typeof document === 'undefined') return
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}
