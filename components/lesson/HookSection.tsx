import { LessonFilmCard } from '@/components/film/LessonFilmCard'
import { Callout } from '@/components/ui/Callout'
import type { Film } from '@/lib/content-schema'
import { Prose } from '@/components/ui/Prose'
import type { LessonV2 } from '@/types/learning'

import { SectionFrame } from './SectionFrame'

/** Introduction: the puzzle as a short bold lead, the story, the aha as a callout, then the lesson film when there is one. */
export function HookSection({ hook, film, title }: { hook: LessonV2['hook']; film?: Film | null; title?: string }) {
  return (
    <SectionFrame id="introduction">
      <p className="mb-4 text-[18px] font-semibold leading-8 text-ink">{hook.question}</p>
      <Prose>
        {hook.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </Prose>
      <Callout variant="aha" title="Aha" className="mt-6">
        <p>{hook.aha}</p>
      </Callout>
      {film ? <LessonFilmCard film={film} title={title ?? ''} /> : null}
    </SectionFrame>
  )
}
