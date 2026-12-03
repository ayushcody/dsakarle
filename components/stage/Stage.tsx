'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'

import { motion } from 'framer-motion'

import { FilmStageView, WatchInFilmLink } from '@/components/film/FilmStageView'
import { Callout, Chip, SegmentedControl, cn } from '@/components/ui'
import type { Film } from '@/lib/content-schema'
import { selectPredicts } from '@/lib/engine/select-predicts'
import { STAGE_GOTO_EVENT } from '@/lib/film-events'
import type { StageGotoDetail } from '@/lib/film-events'
import { formatClock } from '@/lib/film-sync'
import { fade } from '@/lib/motion'
import type { StageMode } from '@/lib/engine/store'
import type { AnyTracer, Frame } from '@/lib/engine/types'
import { loadTracer } from '@/lib/tracers'

import type { StageProps } from './contracts'
import { PlaygroundInput } from './PlaygroundInput'
import { StageProvider, useStage, useStageApi } from './StageProvider'
import { StageView } from './StageView'
import { TrackPicker } from './TrackPicker'

const NO_PREDICTS: number[] = []

/** What the Stage shows: the film (when one exists), the guided run, or the learner's own input. */
type StageViewMode = 'film' | StageMode

function safeRun(tracer: AnyTracer, input: unknown): Frame[] | null {
  try {
    return tracer.run(input).frames
  } catch {
    return null
  }
}

/** Track picker, mode switch and the predict toggle. Lives inside the provider so it can read the store. */
function StageHeader({
  tracks,
  trackId,
  onTrack,
  mode,
  onMode,
  showModes,
  canPlay,
  film,
  showPredict,
  predictPref,
}: {
  tracks: StageProps['tracks']
  trackId: string
  onTrack: (id: string) => void
  mode: StageViewMode
  onMode: (m: StageViewMode) => void
  showModes: boolean
  /** "Try your own" is offered. */
  canPlay: boolean
  /** This track's short: adds "Film · m:ss" as the first option. */
  film?: Film
  /** Questions to ask in this view (guided run, or the film's predict pauses). */
  showPredict: boolean
  predictPref: MutableRefObject<boolean>
}) {
  const api = useStageApi()
  const predictOn = useStage((s) => s.predictEnabled)

  // A fresh store starts with predictions on; restore the learner's choice.
  useEffect(() => {
    if (mode !== 'playground') api.setPredictEnabled(predictPref.current)
  }, [api, mode, predictPref])

  const multi = tracks.length > 1
  const predict = showPredict && mode !== 'playground'
  if (!multi && !showModes && !predict) return null

  const options: Array<{ value: StageViewMode; label: string }> = []
  if (film) options.push({ value: 'film', label: `Film · ${formatClock(film.duration)}` })
  options.push({ value: 'guided', label: 'Watch it run' })
  if (canPlay) options.push({ value: 'playground', label: 'Try your own' })

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <TrackPicker tracks={tracks} value={trackId} onChange={onTrack} />
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {showModes ? (
          <SegmentedControl
            aria-label="Mode"
            value={mode}
            onChange={onMode}
            options={options}
            // Three options must fit a phone on one line each: share the row, tighter padding.
            className={options.length > 2 ? 'w-full sm:w-auto [&>button]:flex-1 [&>button]:whitespace-nowrap [&>button]:px-2 sm:[&>button]:flex-none sm:[&>button]:px-3.5' : undefined}
          />
        ) : null}
        {predict ? (
          <Chip
            selectable
            selected={predictOn}
            onClick={() => {
              predictPref.current = !predictOn
              api.setPredictEnabled(!predictOn)
            }}
            title="Pause before key moments and guess what happens next"
          >
            Predict: {predictOn ? 'on' : 'off'}
          </Chip>
        ) : null}
      </div>
    </div>
  )
}

/**
 * The interactive walkthrough: watch a real run frame by frame, predict the next
 * move, then try your own input. One store per Stage.
 */
export function Stage({ tracks, playground, variant = 'lesson', code, films, listen = false, onGuidedFinish, className }: StageProps) {
  const hero = variant === 'hero'
  const usable = useMemo(() => (hero ? tracks.slice(0, 1) : tracks), [hero, tracks])

  const [trackId, setTrackId] = useState(usable[0]?.id ?? '')
  const [requestedMode, setMode] = useState<StageViewMode>('guided')
  /** Handoffs between the film and the guided run: where to open, and a nonce to remount the store. */
  const [entry, setEntry] = useState<{ frame: number; filmAt: number | null; autoStart: boolean; nonce: number }>({
    frame: 0,
    filmAt: null,
    autoStart: false,
    nonce: 0,
  })
  const [tracers, setTracers] = useState<Record<string, AnyTracer>>({})
  const [loadError, setLoadError] = useState<string | null>(null)
  const [custom, setCustom] = useState<{ trackId: string; frames: Frame[] } | null>(null)
  /** True right after the learner pressed Run: the new run plays itself. */
  const [fresh, setFresh] = useState(false)
  const predictPref = useRef(true)
  const lastRaw = useRef<Record<string, Record<string, string>>>({})

  const track = usable.find((t) => t.id === trackId) ?? usable[0]
  const canPlay = playground && !hero
  const film = !hero && track ? films?.[track.tracer] : undefined
  const view: StageViewMode =
    requestedMode === 'playground' ? (canPlay ? 'playground' : 'guided') : requestedMode === 'film' ? (film ? 'film' : 'guided') : 'guided'
  const mode: StageMode = view === 'playground' ? 'playground' : 'guided'

  // Load every track's tracer up front so switching tracks is instant.
  const tracerKey = usable.map((t) => t.tracer).join('|')
  useEffect(() => {
    let cancelled = false
    const ids = Array.from(new Set(usable.map((t) => t.tracer)))
    Promise.all(ids.map((id) => loadTracer(id).then((t) => [id, t] as const)))
      .then((pairs) => {
        if (!cancelled) setTracers(Object.fromEntries(pairs))
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Could not load the demo.')
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracerKey])

  const tracer = track ? tracers[track.tracer] : undefined
  const presetCount = tracer?.input.presets.length ?? 0
  const presetIndex = track ? Math.min(Math.max(0, track.preset ?? 0), Math.max(0, presetCount - 1)) : 0

  const presetFrames = useMemo(() => {
    const preset = tracer?.input.presets[presetIndex]
    return tracer && preset ? safeRun(tracer, preset.value) : null
  }, [tracer, presetIndex])

  const predictAt = useMemo(
    () => (presetFrames && track?.predict ? selectPredicts(presetFrames, track.predict) : NO_PREDICTS),
    [presetFrames, track?.predict],
  )

  const handleRun = useCallback(
    (input: unknown, raw: Record<string, string>): string | null => {
      if (!tracer || !track) return 'The demo is still loading. Try again in a moment.'
      const frames = safeRun(tracer, input)
      if (!frames || frames.length === 0) return 'That input could not be run. Try a smaller one.'
      lastRaw.current[track.id] = raw
      setCustom({ trackId: track.id, frames })
      setFresh(true)
      return null
    },
    [tracer, track],
  )

  const reportedRef = useRef(false)
  const handleFinish = useCallback(() => {
    if (reportedRef.current) return
    reportedRef.current = true
    onGuidedFinish?.()
  }, [onGuidedFinish])

  const changeTrack = (id: string) => {
    setTrackId(id)
    setCustom(null)
    setFresh(false)
  }

  const changeMode = (m: StageViewMode) => {
    setMode(m)
    setFresh(false)
    setEntry((e) => ({ frame: 0, filmAt: null, autoStart: false, nonce: e.nonce + 1 }))
  }

  /** Film -> Stage: "Step through from here" lands on the same frame in Watch it run. */
  const stepThrough = useCallback((frame: number) => {
    setMode('guided')
    setFresh(false)
    setEntry((e) => ({ frame, filmAt: null, autoStart: false, nonce: e.nonce + 1 }))
  }, [])

  /** Stage -> film: "Watch this part in the film". */
  const openFilmAt = useCallback((t: number) => {
    setMode('film')
    setEntry((e) => ({ frame: 0, filmAt: t, autoStart: true, nonce: e.nonce + 1 }))
  }, [])

  // On a lesson page, the explorable picture and the lesson film ask this Stage to show a frame.
  const usableRef = useRef(usable)
  usableRef.current = usable
  useEffect(() => {
    if (!listen) return
    const on = (e: Event) => {
      const detail = (e as CustomEvent<StageGotoDetail>).detail ?? {}
      const next = detail.track ? usableRef.current.find((t) => t.id === detail.track) : undefined
      if (next) {
        setTrackId(next.id)
        setCustom(null)
      }
      if (detail.mode === 'playground') {
        setMode('playground')
        setFresh(false)
        setEntry((x) => ({ frame: 0, filmAt: null, autoStart: false, nonce: x.nonce + 1 }))
      } else stepThrough(detail.frame ?? 0)
    }
    window.addEventListener(STAGE_GOTO_EVENT, on)
    return () => window.removeEventListener(STAGE_GOTO_EVENT, on)
  }, [listen, stepThrough])

  if (!track) return null

  if (loadError) {
    return (
      <Callout variant="warning" title="Couldn't load the demo" className={className}>
        {loadError}
      </Callout>
    )
  }

  if (!tracer || !presetFrames) {
    return (
      <div
        role="status"
        aria-busy="true"
        className={cn('flex items-center justify-center rounded-card border border-rule bg-paper-raised p-6', hero ? 'min-h-[18rem]' : 'min-h-[26rem] lg:min-h-[41rem]', className)}
      >
        <p className="text-[16px] text-ink-3">{tracer ? 'That example could not be run.' : 'Getting the demo ready…'}</p>
      </div>
    )
  }

  const mineHere = custom && custom.trackId === track.id ? custom : null
  const frames = mode === 'playground' && mineHere ? mineHere.frames : presetFrames
  // New runs inside a mode reload the store (StageProvider reacts to new frames) so the form keeps its state.
  const providerKey = `${track.id}:${view}:${entry.nonce}`
  const filmPredicts = film?.predicts ?? []

  const header = (
    <StageHeader
      tracks={usable}
      trackId={track.id}
      onTrack={changeTrack}
      mode={view}
      onMode={changeMode}
      showModes={canPlay || Boolean(film)}
      canPlay={canPlay}
      film={film}
      showPredict={!hero && (view === 'film' ? filmPredicts.length > 0 : predictAt.length > 0)}
      predictPref={predictPref}
    />
  )

  if (view === 'film' && film) {
    return (
      <StageProvider key={providerKey} frames={presetFrames} mode="guided" predictAt={filmPredicts.map((p) => p.frame)}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade} className={className}>
          <FilmStageView
            film={film}
            tracer={tracer}
            label={track.label}
            header={header}
            startAt={entry.filmAt}
            autoStart={entry.autoStart}
            onStepThrough={stepThrough}
            onTryOwn={canPlay ? () => changeMode('playground') : undefined}
          />
        </motion.div>
      </StageProvider>
    )
  }

  return (
    <StageProvider
      key={providerKey}
      frames={frames}
      mode={mode}
      predictAt={mode === 'guided' ? predictAt : NO_PREDICTS}
      autoPlay={mode === 'playground' && fresh}
      initialIndex={mode === 'guided' ? entry.frame : 0}
    >
      <motion.div initial={entry.nonce > 0 ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={fade} className={className}>
        <StageView
          tracer={tracer}
          variant={variant}
          code={code?.[track.tracer]}
          canTryOwn={canPlay}
          onTryOwn={() => changeMode('playground')}
          onFinish={handleFinish}
          header={header}
          footer={film && mode === 'guided' ? <WatchInFilmLink film={film} onOpen={openFilmAt} /> : null}
          playgroundSlot={
            mode === 'playground' ? (
              <PlaygroundInput
                key={track.id}
                tracer={tracer}
                presetIndex={presetIndex}
                initialValues={lastRaw.current[track.id]}
                onRun={handleRun}
              />
            ) : null
          }
        />
      </motion.div>
    </StageProvider>
  )
}
