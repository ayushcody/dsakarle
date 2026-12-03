'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import { Button, Disclosure, SegmentedControl, cn, focusRing } from '@/components/ui'
import codeStyles from '@/components/stage/code.module.css'
import { useResolvedTheme } from '@/hooks/useResolvedTheme'
import type { Film } from '@/lib/content-schema'
import { chapterAt, formatClock, frameAt, predictCrossed } from '@/lib/film-sync'
import type { FilmPredictPoint } from '@/lib/film-sync'

import styles from './film.module.css'

const SPEEDS = ['0.75', '1', '1.25', '1.5'] as const
type FilmSpeed = (typeof SPEEDS)[number]
const CC_KEY = 'dsakarle-film-cc'

function Icon({ d, fill = false }: { d: string; fill?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const ICON_PLAY = 'M5 3l8 5-8 5z'
const ICON_PAUSE = 'M5 3v10M11 3v10'
const ICON_REPLAY = 'M3 8a5 5 0 1 0 1.8-3.8M3 2.5v3h3'
const ICON_BACK5 = 'M3 8a5 5 0 1 0 1.6-3.7M2.6 1.8v2.9h2.9'
const ICON_FULL = 'M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10'
const ICON_EXIT_FULL = 'M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5'

function readCaptionPref(): boolean {
  try {
    return window.localStorage.getItem(CC_KEY) === '1'
  } catch {
    return false
  }
}

/** 1080p only on wide or dense screens with a decent connection; 720p otherwise. */
function pickQuality(): '1080' | '720' {
  if (typeof window === 'undefined') return '720'
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (conn?.saveData || (conn?.effectiveType && /(^|-)2g|3g/.test(conn.effectiveType))) return '720'
  const wide = window.matchMedia?.('(min-width: 1200px)').matches
  const dense = window.matchMedia?.('(min-width: 700px) and (min-resolution: 2dppx)').matches
  return wide || dense ? '1080' : '720'
}

export interface FilmPlayerProps {
  film: Film
  /** What the film is about, for the accessible name ("Film: Fixed size (k)"). */
  label: string
  /** Start here (seconds) instead of 0. */
  startAt?: number | null
  /** Start playing on mount. Only for opens the learner asked for (a click), never on page load. */
  autoStart?: boolean
  /** Pause at `film.predicts` and call onPredict (the Stage's Predict toggle). */
  predictsEnabled?: boolean
  onPredict?: (point: FilmPredictPoint, index: number) => void
  /** A predict question is open over the film: keyboard play is blocked, and closing it resumes. */
  predictOpen?: boolean
  /** Drawn over the lower third of the video (wide) or under it (narrow). */
  overlay?: ReactNode
  /** The tracer frame on screen changed (from `film.sync`). */
  onFrame?: (frame: number) => void
  /** "Step through from here" / "Step through it": hand over to the Stage at this frame. */
  onStepThrough?: (frame: number) => void
  /** End-of-film secondary action. */
  onTryOwn?: () => void
  className?: string
}

/**
 * The film, as one more way into the Stage. A native video with the Stage's own
 * control style: theme-matched sources (swapped in place, keeping the time), chapter
 * ticks and chips, captions off by default, a seekable transcript, keyboard control,
 * predict pauses and the "Step through from here" handoff. Never autoplays with sound.
 */
export function FilmPlayer({
  film,
  label,
  startAt,
  autoStart = false,
  predictsEnabled = false,
  onPredict,
  predictOpen = false,
  overlay,
  onFrame,
  onStepThrough,
  onTryOwn,
  className,
}: FilmPlayerProps) {
  const uid = useId()
  const transcriptId = `${uid}-transcript`
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const theme = useResolvedTheme()
  // Not rendered into the markup (the src is set imperatively), so reading the screen here is hydration-safe.
  const [quality] = useState<'1080' | '720'>(() => pickQuality())
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [ended, setEnded] = useState(false)
  const [time, setTime] = useState(startAt ?? 0)
  const [duration, setDuration] = useState(film.duration)
  const [speed, setSpeed] = useState<FilmSpeed>('1')
  const [cc, setCc] = useState(false)
  const [transcriptOpen, setTranscriptOpen] = useState(false)
  const [swapping, setSwapping] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const swappingRef = useRef(false)
  const lastTimeRef = useRef(startAt ?? 0)
  const firedRef = useRef<Set<number>>(new Set())
  const frameRef = useRef<number | null>(null)

  const src = film.sources[theme][quality]
  const poster = film.poster[theme]
  const chapters = film.chapters
  const activeChapter = chapterAt(chapters, time)

  useEffect(() => {
    setCc(readCaptionPref())
  }, [])

  // Keep the latest callbacks without re-subscribing listeners.
  const cb = useRef({ onPredict, onFrame, predictsEnabled })
  cb.current = { onPredict, onFrame, predictsEnabled }

  // Theme or quality change: swap the source in place, keeping time and play state.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const current = v.getAttribute('src')
    if (current === src) return
    if (!current || v.readyState === 0) {
      // Nothing loaded yet: just point at the new file, keeping a pending play() alive.
      const t = lastTimeRef.current
      const pending = !v.paused
      v.setAttribute('src', src)
      if (t > 0) v.currentTime = t
      if (pending) void v.play().catch(() => undefined)
      return
    }
    const t = v.currentTime
    const wasPlaying = !v.paused && !v.ended
    swappingRef.current = true
    setSwapping(true)
    const done = () => {
      swappingRef.current = false
      setSwapping(false)
    }
    const onMeta = () => {
      v.currentTime = Math.min(t, Number.isFinite(v.duration) ? v.duration : t)
    }
    const onSeeked = () => {
      v.removeEventListener('seeked', onSeeked)
      if (wasPlaying) void v.play().catch(() => undefined)
      done()
    }
    v.addEventListener('loadedmetadata', onMeta, { once: true })
    v.addEventListener('seeked', onSeeked)
    v.setAttribute('src', src)
    v.load()
    const failSafe = window.setTimeout(done, 4000)
    return () => {
      window.clearTimeout(failSafe)
      v.removeEventListener('loadedmetadata', onMeta)
      v.removeEventListener('seeked', onSeeked)
    }
  }, [src])

  // Start position and learner-requested autoplay.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (startAt && startAt > 0) {
      v.currentTime = startAt
      lastTimeRef.current = startAt
      setTime(startAt)
    }
    if (autoStart) void v.play().catch(() => undefined)
    // Mount only: later starts come through the seek API.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Captions: off by default, remembered.
  useEffect(() => {
    const v = videoRef.current
    const track = v?.textTracks?.[0]
    if (track) track.mode = cc ? 'showing' : 'hidden'
  }, [cc, src])

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = Number(speed)
  }, [speed, src])

  // Media events.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onPlay = () => {
      setPlaying(true)
      setStarted(true)
      setEnded(false)
    }
    const onPause = () => {
      if (!swappingRef.current) setPlaying(false)
    }
    const onEnded = () => {
      setPlaying(false)
      setEnded(true)
    }
    const onTime = () => {
      if (swappingRef.current) return
      lastTimeRef.current = v.currentTime
      setTime(v.currentTime)
    }
    const onSeeked = () => {
      if (swappingRef.current) return
      const t = v.currentTime
      // Seeking back re-arms the predict pauses ahead.
      film.predicts?.forEach((p, i) => {
        if (p.t > t + 0.01) firedRef.current.delete(i)
      })
      if (t < duration - 0.05) setEnded(false)
      onTime()
    }
    const onMeta = () => {
      if (Number.isFinite(v.duration) && v.duration > 0) setDuration(v.duration)
      v.playbackRate = Number(speed)
    }
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    v.addEventListener('ended', onEnded)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('seeked', onSeeked)
    v.addEventListener('loadedmetadata', onMeta)
    return () => {
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
      v.removeEventListener('ended', onEnded)
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('seeked', onSeeked)
      v.removeEventListener('loadedmetadata', onMeta)
    }
  }, [film.predicts, duration, speed])

  // While playing: a frame loop for smooth time, exact predict pauses and frame sync.
  useEffect(() => {
    if (!playing) return
    const v = videoRef.current
    if (!v) return
    let raf = 0
    let lastPaint = 0
    const tick = (now: number) => {
      if (!swappingRef.current) {
        const t = v.currentTime
        const prev = lastTimeRef.current
        const { predictsEnabled: ask, onPredict: hand } = cb.current
        const hit = ask && hand ? predictCrossed(film.predicts, prev, t, firedRef.current) : null
        if (hit !== null && film.predicts) {
          const point = film.predicts[hit]
          firedRef.current.add(hit)
          v.pause()
          v.currentTime = point.t
          lastTimeRef.current = point.t
          setTime(point.t)
          hand?.(point, hit)
          return
        }
        lastTimeRef.current = t
        if (now - lastPaint > 90) {
          lastPaint = now
          setTime(t)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, film.predicts])

  // The Stage follows the film's frame.
  useEffect(() => {
    const f = frameAt(film.sync, time) ?? (film.sync?.length ? film.sync[0].frame : null)
    if (f !== null && f !== frameRef.current) {
      frameRef.current = f
      cb.current.onFrame?.(f)
    }
  }, [time, film.sync])

  // Closing the predict card resumes the film.
  const wasOpen = useRef(predictOpen)
  useEffect(() => {
    if (wasOpen.current && !predictOpen) void videoRef.current?.play().catch(() => undefined)
    wasOpen.current = predictOpen
  }, [predictOpen])

  useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === rootRef.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  // --- actions -------------------------------------------------------------

  const seek = useCallback(
    (t: number) => {
      const v = videoRef.current
      if (!v) return
      const max = Math.max(0, (Number.isFinite(v.duration) && v.duration > 0 ? v.duration : duration) - 0.05)
      const to = Math.max(0, Math.min(t, max))
      v.currentTime = to
      lastTimeRef.current = to
      setTime(to)
      if (to < max) setEnded(false)
    },
    [duration],
  )

  const toggle = useCallback(() => {
    const v = videoRef.current
    if (!v || predictOpen) return
    if (v.paused || v.ended) {
      if (v.ended) seek(0)
      void v.play().catch(() => undefined)
    } else v.pause()
  }, [predictOpen, seek])

  const jumpChapter = (dir: 1 | -1) => {
    const i = chapterAt(chapters, time)
    if (dir === 1) {
      const next = chapters[i + 1]
      if (next) seek(next.t)
    } else {
      const here = chapters[i]
      seek(here && time - here.t > 2 ? here.t : chapters[Math.max(0, i - 1)].t)
    }
  }

  const toggleCc = () => {
    setCc((on) => {
      try {
        window.localStorage.setItem(CC_KEY, on ? '0' : '1')
      } catch {
        // private mode: the choice lasts for this page only
      }
      return !on
    })
  }

  const toggleFullscreen = () => {
    const el = rootRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void el.requestFullscreen?.().catch(() => undefined)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
    const t = e.target as HTMLElement
    if (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName)) return
    if (t.tagName === 'INPUT' && (t as HTMLInputElement).type !== 'range') return
    switch (e.key) {
      case ' ':
      case 'Spacebar':
        if (t.closest('button, a, summary, [role="radio"]')) return
        toggle()
        break
      case 'ArrowRight':
      case 'ArrowLeft':
        if (t.closest('[role="radiogroup"], input, [role="dialog"]') || predictOpen) return
        jumpChapter(e.key === 'ArrowRight' ? 1 : -1)
        break
      case ',':
        seek(time - 5)
        break
      case '.':
        seek(time + 5)
        break
      case 'c':
      case 'C':
        toggleCc()
        break
      case 'f':
      case 'F':
        toggleFullscreen()
        break
      default:
        return
    }
    e.preventDefault()
  }

  const byChapter = useMemo(
    () => chapters.map((c, i) => ({ ...c, index: i, lines: film.transcript.filter((l) => l.chapter === i) })),
    [chapters, film.transcript],
  )

  const syncFrame = frameAt(film.sync, time) ?? (film.sync?.[0]?.frame ?? 0)
  const canHandOff = Boolean(onStepThrough)
  const showStepHere = canHandOff && !playing && !ended && time > 0.25 && !predictOpen && Boolean(film.sync?.length)
  const playLabel = playing ? 'Pause' : ended ? 'Replay' : 'Play'
  const total = duration

  return (
    <div
      ref={rootRef}
      role="group"
      tabIndex={0}
      aria-label={`Film: ${label}. Space plays or pauses, left and right arrows jump between chapters, comma and period move 5 seconds.`}
      onKeyDown={onKeyDown}
      className={cn(styles.player, focusRing, 'rounded-card focus-visible:outline-offset-4', className)}
      data-film-player=""
    >
      <div className={styles.stack}>
        <div className={styles.frame}>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption -- the captions track is below */}
          <video
            ref={videoRef}
            className={styles.video}
            preload="none"
            poster={poster}
            playsInline
            crossOrigin="anonymous"
            onClick={toggle}
            aria-label={`Film: ${label}`}
            data-theme-src={theme}
          >
            <track kind="captions" src={film.captions.en} srcLang="en" label="English" />
          </video>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" aria-hidden="true" className={styles.swapPoster} data-on={swapping ? 'true' : 'false'} />
          {showStepHere ? (
            <div className="absolute bottom-3 right-3 z-[2]">
              <Button variant="secondary" onClick={() => onStepThrough?.(syncFrame)} trailingIcon={<span>→</span>} className="shadow-1" data-step-frame={syncFrame}>
                Step through from here
              </Button>
            </div>
          ) : null}
          {!started && !playing ? (
            <button type="button" onClick={toggle} className={cn(styles.bigPlay, focusRing)} aria-label={`Play the film, ${formatClock(total)}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                <path d="M7 4.5l13 7.5-13 7.5z" />
              </svg>
            </button>
          ) : null}
        </div>
        {overlay ? <div className={styles.overlay}>{overlay}</div> : null}
      </div>

      {/* Controls, in the Stage's own style. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" onClick={() => seek(time - 5)} aria-label="Back 5 seconds" title="Back 5 seconds ( , )" className="!px-3" aria-keyshortcuts=",">
            <Icon d={ICON_BACK5} />
          </Button>
          <Button
            variant="primary"
            onClick={toggle}
            disabled={predictOpen}
            leadingIcon={<Icon d={playing ? ICON_PAUSE : ended ? ICON_REPLAY : ICON_PLAY} fill={!playing && !ended} />}
            className="min-w-[6.5rem]"
            aria-keyshortcuts="Space"
          >
            {playLabel}
          </Button>
        </div>

        <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-0 sm:flex-1 sm:min-w-[10rem]">
          <div className={styles.scrub}>
            <input
              type="range"
              min={0}
              max={total}
              step={0.1}
              value={Math.min(time, total)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Film position"
              aria-valuetext={`${formatClock(time)} of ${formatClock(total)}, chapter ${activeChapter + 1}: ${chapters[activeChapter]?.title ?? ''}`}
              className={cn(codeStyles.range, 'relative z-[1] h-10 w-full min-w-0 cursor-pointer rounded-pill', focusRing)}
            />
            <div className={styles.ticks} aria-hidden="true">
              {chapters.slice(1).map((c) => (
                <span key={c.t} className={styles.tick} style={{ left: `${(c.t / total) * 100}%` }} />
              ))}
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap text-[14px] tabular-nums text-ink-3" data-film-time={time.toFixed(2)}>
            <span className="sr-only">Time </span>
            {formatClock(time)} / {formatClock(total)}
          </span>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <SegmentedControl
            aria-label="Film speed"
            value={speed}
            onChange={setSpeed}
            options={SPEEDS.map((s) => ({ value: s, label: `${s}×` }))}
          />
          <Button variant="secondary" onClick={toggleCc} aria-pressed={cc} title="Captions (C)" aria-keyshortcuts="C" className={cn('!px-3', cc && '!border-coral-ink !text-coral-ink')}>
            CC
          </Button>
          <Button
            variant="secondary"
            onClick={() => setTranscriptOpen((o) => !o)}
            aria-expanded={transcriptOpen}
            aria-controls={transcriptId}
            className="!px-3"
          >
            Transcript
          </Button>
          <Button
            variant="secondary"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
            title="Full screen (F)"
            aria-keyshortcuts="F"
            className="!px-3"
          >
            <Icon d={fullscreen ? ICON_EXIT_FULL : ICON_FULL} />
          </Button>
        </div>
      </div>

      {ended && canHandOff ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2" role="status">
          <p className="m-0 text-[15px] font-medium text-ink">Your turn.</p>
          <Button onClick={() => onStepThrough?.(0)} trailingIcon={<span>→</span>}>
            Step through it
          </Button>
          {onTryOwn ? (
            <Button variant="secondary" onClick={onTryOwn}>
              Try your own
            </Button>
          ) : null}
        </div>
      ) : null}

      <nav aria-label="Chapters">
        <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
          {chapters.map((c, i) => {
            const active = i === activeChapter
            return (
              <li key={`${c.t}-${c.title}`}>
                <button
                  type="button"
                  onClick={() => seek(c.t)}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-2 rounded-control border px-3 text-[13px] font-medium transition-colors duration-150',
                    focusRing,
                    active ? 'border-coral-ink bg-coral-wash text-coral-ink' : 'border-rule bg-paper-sunken text-ink-2 hover:border-rule-strong hover:text-ink',
                  )}
                >
                  {c.title}
                  <span className={cn('tabular-nums', active ? 'text-coral-ink' : 'text-ink-3')}>{formatClock(c.t)}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <Disclosure title="Transcript" open={transcriptOpen} onOpenChange={setTranscriptOpen} panelId={transcriptId}>
        <div className="flex flex-col gap-4">
          {byChapter.map((c) =>
            c.lines.length > 0 ? (
              <section key={c.index} aria-label={`Chapter ${c.index + 1}: ${c.title}`}>
                <h3 className="t-eyebrow mb-1">{c.title}</h3>
                <ul className="m-0 flex list-none flex-col p-0">
                  {c.lines.map((line) => (
                    <li key={`${line.t}-${line.text}`}>
                      <button
                        type="button"
                        onClick={() => seek(line.t)}
                        className={cn('flex w-full items-baseline gap-3 rounded-cell px-2 py-1.5 text-left text-[15px] leading-6 text-ink-2 hover:bg-paper-sunken hover:text-ink', focusRing)}
                      >
                        <span className="w-10 shrink-0 font-mono text-[12px] tabular-nums text-ink-3">{formatClock(line.t)}</span>
                        <span className="min-w-0">{line.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
        </div>
      </Disclosure>
    </div>
  )
}
