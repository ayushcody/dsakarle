'use client'

import { motion } from 'framer-motion'
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'

import { ScrollRegion } from '@/components/stage/primitives/ScrollRegion'
import { ScenePicture } from '@/components/stage/scenes/ScenePicture'
import { layoutScene, planNotes, resolveTarget } from '@/components/stage/scenes/layout'
import { Button, cn, focusRing } from '@/components/ui'
import { useMediaQuery, useResolvedTheme } from '@/hooks/useResolvedTheme'
import type { Film } from '@/lib/content-schema'
import type { Scene } from '@/lib/engine/types'
import { FILM_OPEN_EVENT, STAGE_GOTO_EVENT, emit, scrollToSection } from '@/lib/film-events'
import type { FilmOpenDetail, StageGotoDetail } from '@/lib/film-events'
import { fade } from '@/lib/motion'
import type { Callout } from '@/types/learning'

import styles from './picture.module.css'

type Spot = NonNullable<Film['picture']>[number]

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface Placed {
  /** Marker centre, relative to the picture box. */
  mx: number
  my: number
  /** The handwritten note's box. */
  note: Rect
  /** The scene target's box (single-svg scenes only). */
  target: Rect | null
}

export interface ExplorablePictureProps {
  scene: Scene
  callouts: Callout[]
  /** Depth for each callout, from the lesson film manifest. Absent = callout text only. */
  spots?: Film['picture']
  /** A lesson film exists on the page ("Watch this in the film" links need it). */
  hasFilm?: boolean
  /** Poster frames, used for a loop's ▶ under reduced motion when the loop has none. */
  posters?: Film['poster']
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * The lesson's Picture, made tappable. The same scene and handwritten callouts as
 * ScenePicture; each callout gets a numbered marker. Hover or focus highlights its
 * target and dims the rest; click, tap or Enter opens a popover (a bottom sheet under
 * 640 px) with the detail, an optional silent loop, and links into the film and the
 * Stage. Nothing moves until the learner asks.
 */
export function ExplorablePicture({ scene, callouts, spots, hasFilm = false, posters }: ExplorablePictureProps) {
  const uid = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const markerRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [placed, setPlaced] = useState<Array<Placed | null>>([])
  const [frame, setFrame] = useState<Rect | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [seen, setSeen] = useState(false)
  const narrow = useMediaQuery('(max-width: 639px)')
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const theme = useResolvedTheme()

  const spotFor = useCallback((target: string): Spot | undefined => spots?.find((s) => s.target === target), [spots])

  // Where the scene layout puts each target (single-svg scenes; composites only get markers).
  const geometry = useMemo(() => {
    if (scene.kind === 'composite') return null
    const layout = layoutScene(scene, 'comfortable')
    const notes = [...(scene.annotations ?? []), ...callouts]
    const plan = planNotes(scene, layout, notes, 'comfortable', { minTopRows: 0 })
    return { layout, top: plan.top }
  }, [scene, callouts])

  const measure = useCallback(() => {
    const box = boxRef.current
    const root = sceneRef.current
    if (!box || !root) return
    const b = box.getBoundingClientRect()
    const svg = root.querySelector('svg')
    const notes = Array.from(root.querySelectorAll<SVGGElement>('g[role="note"]'))
    const used = new Set<SVGGElement>()
    let k = 1
    let svgRect: DOMRect | null = null
    if (svg) {
      svgRect = svg.getBoundingClientRect()
      const vb = svg.viewBox?.baseVal
      k = vb && vb.width > 0 ? svgRect.width / vb.width : 1
      setFrame({ x: svgRect.left - b.left, y: svgRect.top - b.top, w: svgRect.width, h: svgRect.height })
    }
    setPlaced(
      callouts.map((c) => {
        const label = c.text.replace(/\n/g, ' ')
        const g = notes.find((n) => !used.has(n) && n.getAttribute('aria-label') === label)
        if (!g) return null
        used.add(g)
        const text = g.querySelector('text') ?? g
        const r = text.getBoundingClientRect()
        const note = { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }
        const left = note.x - 16
        const mx = left >= 12 ? left : note.x + note.w + 16
        const my = note.y + note.h / 2
        let target: Rect | null = null
        if (geometry && svgRect && scene.kind !== 'composite') {
          const info = resolveTarget(scene, geometry.layout, c.target)
          if (info) {
            target = {
              x: svgRect.left - b.left + info.box.x * k,
              y: svgRect.top - b.top + (info.box.y + geometry.top) * k,
              w: info.box.w * k,
              h: info.box.h * k,
            }
          }
        }
        return { mx, my, note, target }
      }),
    )
  }, [callouts, geometry, scene])

  useLayoutEffect(() => {
    measure()
    const root = sceneRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(root)
    if (boxRef.current) ro.observe(boxRef.current)
    void document.fonts?.ready.then(() => measure())
    // Notes fade in after mount; measure again once they are laid out.
    const late = window.setTimeout(measure, 250)
    return () => {
      ro.disconnect()
      window.clearTimeout(late)
    }
  }, [measure])

  // First view: the markers pulse once, in order (CSS skips it under reduced motion).
  useEffect(() => {
    const el = boxRef.current
    if (!el || seen || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [seen])

  const count = callouts.length
  const ready = placed.map((p, i) => (p ? i : -1)).filter((i) => i >= 0)

  const close = useCallback((returnFocus = true) => {
    setOpen((current) => {
      if (current !== null && returnFocus) window.setTimeout(() => markerRefs.current[current]?.focus({ preventScroll: true }), 0)
      return null
    })
  }, [])

  const walk = useCallback(
    (dir: 1 | -1) => {
      setOpen((current) => {
        if (current === null || ready.length === 0) return current
        const at = ready.indexOf(current)
        return ready[(at + dir + ready.length) % ready.length]
      })
    },
    [ready],
  )

  // Focus moves into the popover when it opens or walks.
  useEffect(() => {
    if (open !== null) dialogRef.current?.focus({ preventScroll: true })
  }, [open])

  // Click outside closes it.
  useEffect(() => {
    if (open === null) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (dialogRef.current?.contains(t)) return
      if (markerRefs.current.some((m) => m?.contains(t))) return
      close()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, close])

  const onDialogKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const t = e.target as HTMLElement
      if (t.tagName === 'VIDEO') return
      e.preventDefault()
      walk(e.key === 'ArrowRight' ? 1 : -1)
    }
  }

  // Swipe on the bottom sheet: down closes, sideways walks.
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const onSheetDown = (e: ReactPointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onSheetUp = (e: ReactPointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (dy > 60 && Math.abs(dy) > Math.abs(dx)) close()
    else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) walk(dx < 0 ? 1 : -1)
  }

  const active = open ?? hover
  const activePlaced = active !== null ? placed[active] : null

  const goStage = (spot: Spot | undefined) => {
    const detail: StageGotoDetail = spot?.stage ? { track: spot.stage.track, frame: spot.stage.frame } : {}
    close(false)
    emit(STAGE_GOTO_EVENT, detail)
    scrollToSection('watch')
  }
  const goFilm = (spot: Spot) => {
    close(false)
    emit<FilmOpenDetail>(FILM_OPEN_EVENT, { chapter: spot.film?.chapter })
  }

  const openCallout = open !== null ? callouts[open] : null
  const openSpot = openCallout ? spotFor(openCallout.target) : undefined
  const openPlaced = open !== null ? placed[open] : null
  const titleId = `${uid}-title`
  const popW = 340

  let popStyle: React.CSSProperties | undefined
  if (!narrow && openPlaced && boxRef.current) {
    const bw = boxRef.current.clientWidth
    const w = Math.min(popW, bw - 16)
    const left = Math.max(8, Math.min(openPlaced.mx - w / 2, bw - w - 8))
    popStyle = { left, top: openPlaced.my + 24, width: w }
  }

  const loop = openSpot?.loop
  const loopPoster = loop?.poster ?? posters?.[theme]

  const popover =
    openCallout && open !== null ? (
      <motion.div
        key={open}
        ref={dialogRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onDialogKey}
        initial={{ opacity: 0, y: narrow ? 16 : 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={fade}
        className={cn(
          narrow ? styles.sheet : styles.popover,
          'flex flex-col gap-3 border border-rule-strong bg-paper-raised p-4 shadow-2 outline-none',
          focusRing,
        )}
        style={popStyle}
        onPointerDown={narrow ? onSheetDown : undefined}
        onPointerUp={narrow ? onSheetUp : undefined}
        data-hotspot-popover={open}
      >
        {narrow ? (
          <button type="button" onClick={() => close()} aria-label="Close" className={cn(styles.handle, focusRing)}>
            <span aria-hidden="true" />
          </button>
        ) : null}
        <div className="flex items-start justify-between gap-3">
          <h3 id={titleId} className="m-0 text-[16px] font-semibold leading-6 text-ink">
            {openSpot?.title ?? capitalise(openCallout.text)}
          </h3>
          {narrow ? null : (
            <button
              type="button"
              onClick={() => close()}
              aria-label="Close"
              className={cn('-mr-2 -mt-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-ink-3 hover:bg-paper-sunken hover:text-ink', focusRing)}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          )}
        </div>
        {openSpot?.body ? <p className="m-0 text-[15px] leading-6 text-ink-2">{openSpot.body}</p> : null}
        {loop ? <PictureLoop key={`${open}-${theme}`} src={loop[theme]} poster={loopPoster} reduce={reduce} label={openSpot?.title ?? openCallout.text} /> : null}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {hasFilm && openSpot?.film ? (
            <Button variant="link" onClick={() => goFilm(openSpot)} className="text-[14px]">
              Watch this in the film
            </Button>
          ) : null}
          <Button variant="link" onClick={() => goStage(openSpot)} className="text-[14px]">
            Step through it
          </Button>
        </div>
        {ready.length > 1 ? (
          <div className="flex items-center justify-between gap-2 border-t border-rule pt-2">
            <Button variant="ghost" size="sm" onClick={() => walk(-1)} aria-label="Previous detail" className="!px-3">
              <span aria-hidden="true">←</span>
            </Button>
            <span className="text-[13px] tabular-nums text-ink-3" aria-live="polite">
              {ready.indexOf(open) + 1} of {ready.length}
            </span>
            <Button variant="ghost" size="sm" onClick={() => walk(1)} aria-label="Next detail" className="!px-3">
              <span aria-hidden="true">→</span>
            </Button>
          </div>
        ) : null}
      </motion.div>
    ) : null

  return (
    <div ref={boxRef} className={cn(styles.box, seen && styles.seen)} data-explorable-picture="">
      <ScrollRegion label="The picture, scrolls sideways" className="rounded-card border border-rule bg-paper-raised p-4 sm:p-6">
        <div ref={sceneRef}>
          <ScenePicture scene={scene} callouts={callouts} />
        </div>
      </ScrollRegion>

      {/* Hover / focus: the target keeps full strength, the rest of the scene dims to 70%. */}
      {frame ? (
        <svg
          aria-hidden="true"
          className={styles.dim}
          data-on={activePlaced ? 'true' : 'false'}
          style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}
          viewBox={`0 0 ${frame.w} ${frame.h}`}
        >
          {activePlaced ? (
            <>
              <path
                fillRule="evenodd"
                d={[
                  `M0 0H${frame.w}V${frame.h}H0Z`,
                  ...[activePlaced.target, activePlaced.note]
                    .filter((r): r is Rect => r !== null)
                    .map((r) => {
                      const p = 6
                      const x = r.x - frame.x - p
                      const y = r.y - frame.y - p
                      return `M${x} ${y}h${r.w + p * 2}v${r.h + p * 2}h${-(r.w + p * 2)}Z`
                    }),
                ].join('')}
                className={styles.dimFill}
              />
              {activePlaced.target ? (
                <rect
                  x={activePlaced.target.x - frame.x - 6}
                  y={activePlaced.target.y - frame.y - 6}
                  width={activePlaced.target.w + 12}
                  height={activePlaced.target.h + 12}
                  rx={8}
                  className={styles.dimRing}
                />
              ) : null}
            </>
          ) : null}
        </svg>
      ) : null}

      {placed.map((p, i) =>
        p ? (
          <div
            key={`area-${i}`}
            aria-hidden="true"
            className={styles.noteArea}
            style={{ left: p.note.x - 4, top: p.note.y - 4, width: p.note.w + 8, height: p.note.h + 8 }}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            onClick={() => setOpen(i)}
          />
        ) : null,
      )}

      {placed.map((p, i) =>
        p ? (
          <button
            key={`marker-${i}`}
            ref={(el) => {
              markerRefs.current[i] = el
            }}
            type="button"
            className={cn(styles.marker, focusRing)}
            style={{ left: p.mx, top: p.my, ['--i' as string]: ready.indexOf(i) }}
            aria-label={`${callouts[i].text.replace(/\n/g, ' ')}, detail ${ready.indexOf(i) + 1} of ${ready.length}`}
            aria-haspopup="dialog"
            aria-expanded={open === i}
            onClick={() => setOpen((o) => (o === i ? null : i))}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            onFocus={() => setHover(i)}
            onBlur={() => setHover((h) => (h === i ? null : h))}
            data-hotspot={i}
          >
            <span className={styles.dot} data-active={active === i ? 'true' : 'false'}>
              {ready.indexOf(i) + 1}
            </span>
          </button>
        ) : null,
      )}

      {popover}
      {count === 0 ? null : <span className="sr-only">Press a numbered marker to explore that part of the picture.</span>}
    </div>
  )
}

/** The living detail: a silent loop that plays only while the popover is open; poster and ▶ under reduced motion. */
function PictureLoop({ src, poster, reduce, label }: { src: string; poster?: string; reduce: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(!reduce)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (playing) void v.play().catch(() => undefined)
    else v.pause()
  }, [playing])
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-cell border border-rule bg-paper-sunken">
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload={reduce ? 'none' : 'auto'}
        aria-label={`Silent loop: ${label}`}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {reduce && !playing ? (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play the loop: ${label}`}
          className={cn('absolute left-1/2 top-1/2 inline-flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill border border-rule-strong bg-paper-raised text-coral-ink', focusRing)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor">
            <path d="M7 4.5l13 7.5-13 7.5z" />
          </svg>
        </button>
      ) : null}
    </div>
  )
}
