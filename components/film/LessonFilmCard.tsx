'use client'

import { useEffect, useRef, useState } from 'react'

import { cn, focusRing } from '@/components/ui'
import type { Film } from '@/lib/content-schema'
import { FILM_OPEN_EVENT, STAGE_GOTO_EVENT, emit, scrollToSection } from '@/lib/film-events'
import type { FilmOpenDetail, StageGotoDetail } from '@/lib/film-events'
import { filmMinutes, formatClock } from '@/lib/film-sync'

import { FilmPlayer } from './FilmPlayer'
import styles from './film.module.css'

export interface LessonFilmCardProps {
  film: Film
  /** Lesson title, for the player's accessible name. */
  title: string
}

/** Both theme posters; CSS shows the one that matches. */
export function ThemedPoster({ poster, className }: { poster: Film['poster']; className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster.light} alt="" loading="lazy" decoding="async" className={cn(styles.posterLight, className)} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster.dark} alt="" loading="lazy" decoding="async" className={cn(styles.posterDark, className)} />
    </>
  )
}

/**
 * "Watch the N-min film" under the lesson hook: a compact card that expands into the
 * player in place (never a modal). The explorable picture can open it at a chapter.
 */
export function LessonFilmCard({ film, title }: LessonFilmCardProps) {
  const [open, setOpen] = useState<{ at: number | null; nonce: number; auto?: boolean } | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  // Arriving from the Films page (/learn/<slug>#lesson-film): show the player ready to play. It never
  // starts on its own, because a film has sound and the learner has not pressed play on this page yet.
  useEffect(() => {
    if (window.location.hash !== '#lesson-film') return
    setOpen({ at: null, nonce: 1, auto: false })
    // The player is taller than the card the browser scrolled to, so centre it once it has rendered.
    // Instant, not smooth: the page's smooth scrolling is cut short by the browser's own jump to the anchor.
    const id = window.setTimeout(() => boxRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }), 250)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const on = (e: Event) => {
      const { chapter } = (e as CustomEvent<FilmOpenDetail>).detail ?? {}
      const at = chapter !== undefined ? film.chapters[chapter]?.t ?? null : null
      setOpen((o) => ({ at, nonce: (o?.nonce ?? 0) + 1 }))
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      boxRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    }
    window.addEventListener(FILM_OPEN_EVENT, on)
    return () => window.removeEventListener(FILM_OPEN_EVENT, on)
  }, [film.chapters])

  // Keyboard users land in the player they just opened.
  useEffect(() => {
    if (open) boxRef.current?.querySelector<HTMLElement>('[data-film-player]')?.focus({ preventScroll: true })
  }, [open])

  const toStage = (detail: StageGotoDetail) => {
    emit(STAGE_GOTO_EVENT, detail)
    scrollToSection('watch')
  }

  const minutes = filmMinutes(film.duration)

  return (
    <div ref={boxRef} id="lesson-film" className="mt-6 scroll-mt-24" data-lesson-film="">
      {open ? (
        <FilmPlayer
          key={open.nonce}
          film={film}
          label={`${title}, the ${minutes}-minute film`}
          startAt={open.at}
          autoStart={open.auto !== false}
          onStepThrough={film.track ? (frame) => toStage({ track: film.track, frame }) : undefined}
          onTryOwn={() => toStage({ track: film.track, mode: 'playground' })}
        />
      ) : (
        <button
          type="button"
          onClick={() => setOpen({ at: null, nonce: 1 })}
          className={cn(
            'group flex w-full items-center gap-4 rounded-card border border-rule bg-paper-raised p-3 text-left transition-colors duration-150 hover:border-rule-strong hover:bg-paper-sunken',
            focusRing,
          )}
        >
          <span className="relative aspect-video w-[132px] shrink-0 overflow-hidden rounded-cell border border-rule bg-paper sm:w-[168px]">
            <ThemedPoster poster={film.poster} className="absolute inset-0 h-full w-full object-cover" />
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-rule-strong bg-paper-raised text-coral-ink shadow-1">
                <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor">
                  <path d="M7 4.5l13 7.5-13 7.5z" />
                </svg>
              </span>
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-semibold leading-6 text-ink">Watch the {minutes}-min film</span>
            <span className="mt-0.5 block text-[13px] leading-5 text-ink-3">
              <span className="tabular-nums">{formatClock(film.duration)}</span>
              <span aria-hidden="true"> · </span>
              <span className="sr-only">, chapters: </span>
              {film.chapters.map((c) => c.title).join(' · ')}
            </span>
          </span>
        </button>
      )}
    </div>
  )
}
