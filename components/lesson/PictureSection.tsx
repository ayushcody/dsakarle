'use client'

import { ExplorablePicture } from '@/components/film/ExplorablePicture'
import type { Film } from '@/lib/content-schema'
import type { LessonV2 } from '@/types/learning'

import { SectionFrame } from './SectionFrame'

/**
 * The Picture with handwritten callouts, on a paper card, made explorable: each callout
 * has a numbered marker that opens a short detail. Works with or without a lesson film.
 */
export function PictureSection({ shape, film }: { shape: LessonV2['shape']; film?: Film | null }) {
  return (
    <SectionFrame id="picture" width="wide">
      <figure className="m-0">
        <ExplorablePicture
          scene={shape.scene}
          callouts={shape.callouts}
          spots={film?.picture}
          hasFilm={Boolean(film)}
          posters={film?.poster}
        />
      </figure>
    </SectionFrame>
  )
}
