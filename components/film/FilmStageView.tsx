'use client'

import { useCallback, useRef } from 'react'
import type { ReactNode } from 'react'

import { Button, cn } from '@/components/ui'
import { PredictPrompt } from '@/components/stage/PredictPrompt'
import { RuleRail } from '@/components/stage/RuleRail'
import { useStage, useStageStore } from '@/components/stage/StageProvider'
import type { Film } from '@/lib/content-schema'
import type { AnyTracer } from '@/lib/engine/types'
import type { FilmPredictPoint } from '@/lib/film-sync'
import { timeOfFrame } from '@/lib/film-sync'

import { FilmPlayer } from './FilmPlayer'
import styles from './film.module.css'

export interface FilmStageViewProps {
  film: Film
  tracer: AnyTracer
  label: string
  header?: ReactNode
  startAt?: number | null
  autoStart?: boolean
  onStepThrough: (frame: number) => void
  onTryOwn?: () => void
  className?: string
}

/**
 * The Stage's Film tab: the player where the scene was, the Rule Rail beside it.
 * Lives inside its own StageProvider (the guided run's frames), so the Rule Rail and
 * the predict card read the same store they do when stepping. The film drives the
 * store's frame; a predict pause opens the store's prompt over the film.
 */
export function FilmStageView({ film, tracer, label, header, startAt, autoStart, onStepThrough, onTryOwn, className }: FilmStageViewProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const store = useStageStore()
  const predictOn = useStage((s) => s.predictEnabled)
  const promptOpen = useStage((s) => s.prompt !== null)

  const onFrame = useCallback(
    (frame: number) => {
      const s = store.getState()
      if (s.prompt) return
      const i = Math.max(0, Math.min(frame, s.frames.length - 1))
      if (i !== s.index) store.setState({ index: i })
    },
    [store],
  )

  const onPredict = useCallback(
    (point: FilmPredictPoint) => {
      const s = store.getState()
      if (!s.frames[point.frame]?.predict) return
      store.setState({ index: point.frame, playing: false, prompt: { frameIndex: point.frame, attempts: 0, status: 'asking' } })
    },
    [store],
  )

  return (
    <div
      ref={rootRef}
      className={cn(styles.view, 'flex flex-col gap-4 rounded-card border border-rule bg-paper-raised p-4', className)}
      data-stage-view="film"
    >
      {header}
      <div className={styles.viewBody}>
        <FilmPlayer
          film={film}
          label={label}
          startAt={startAt}
          autoStart={autoStart}
          predictsEnabled={predictOn}
          onPredict={onPredict}
          predictOpen={promptOpen}
          overlay={promptOpen ? <PredictPrompt scopeRef={rootRef} /> : null}
          onFrame={onFrame}
          onStepThrough={onStepThrough}
          onTryOwn={onTryOwn}
        />
        <div className="flex min-w-0 flex-col gap-5">
          <RuleRail anchors={tracer.anchors} />
          <p className="m-0 text-[13px] leading-5 text-ink-3">The rule lights up as the film reaches it, just as it does when you step.</p>
        </div>
      </div>
    </div>
  )
}

/** The quiet reverse link in "Watch it run": open the film where it shows the current frame. */
export function WatchInFilmLink({ film, onOpen }: { film: Film; onOpen: (t: number) => void }) {
  const index = useStage((s) => s.index)
  const t = timeOfFrame(film.sync, index)
  if (t === null) return null
  return (
    <div className="flex justify-end">
      <Button variant="link" onClick={() => onOpen(t)} className="text-[14px]" data-film-at={t}>
        Watch this part in the film
      </Button>
    </div>
  )
}
