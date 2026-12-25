/**
 * Export what a film needs from the site's own data, so the video shows the real algorithm.
 *
 *   npx tsx .claude/skills/dsakarle-films/scripts/export-frames.ts --list
 *   npx tsx .claude/skills/dsakarle-films/scripts/export-frames.ts sliding-window/max-sum-k [--preset 0] [--out <dir>]
 *   npx tsx .claude/skills/dsakarle-films/scripts/export-frames.ts --lesson sliding-window [--out <dir>]
 *
 * Run from the repo root (tsx reads tsconfig.json there, so `@/` imports resolve).
 * Default output: films/<topic>/<algo>/data/ (lessons: films/_lessons/<slug>/data/). films/ is gitignored for media.
 *
 * Writes:
 *   trace.json   { tracer, title, label, lesson, anchors, vars, preset, result, frames[], ruleRuns[], predicts[] }
 *   lesson.json  (with --lesson) hook, shape, mentalModel, recognise, template, tracks, curriculum meta
 * Never edits anything inside the repo.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { loadTracer, TRACER_IDS } from '@/lib/tracers'

type Json = Record<string, unknown>

const ROOT = process.cwd()
const args = process.argv.slice(2)
const flag = (name: string) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

const curriculum = JSON.parse(readFileSync(join(ROOT, 'content/curriculum.json'), 'utf8'))

function readLesson(slug: string): Json | null {
  try {
    return JSON.parse(readFileSync(join(ROOT, `content/topics/${slug}.json`), 'utf8'))
  } catch {
    return null
  }
}

/** Every lesson in curriculum order, with its path, whatever shape curriculum.json uses for nesting. */
function lessonsInOrder(): Array<{ slug: string; title: string; path: string; status?: string }> {
  const out: Array<{ slug: string; title: string; path: string; status?: string }> = []
  const seen = new Set<string>()
  const walk = (node: unknown, path: string) => {
    if (Array.isArray(node)) return node.forEach((n) => walk(n, path))
    if (!node || typeof node !== 'object') return
    const o = node as Json
    const here = typeof o.title === 'string' && Array.isArray(o.sections) ? String(o.id ?? o.title) : path
    if (typeof o.slug === 'string' && typeof o.title === 'string' && !seen.has(o.slug)) {
      seen.add(o.slug)
      out.push({ slug: o.slug, title: o.title, path: here, status: o.status as string | undefined })
    }
    Object.values(o).forEach((v) => walk(v, here))
  }
  walk(curriculum, '')
  return out
}

function defaultOut(id: string) {
  return resolve(ROOT, 'films', ...id.split('/'), 'data')
}

async function exportTrack(id: string, presetIndex: number | undefined, outDir: string) {
  const tracer = await loadTracer(id)
  // Which lesson owns this track, and which preset and predict tags it uses there.
  let owner: { slug: string; track: Json } | null = null
  for (const l of lessonsInOrder()) {
    const lesson = readLesson(l.slug)
    const tracks = ((lesson?.stage as Json | undefined)?.tracks as Json[] | undefined) ?? []
    const t = tracks.find((x) => x.tracer === id)
    if (t) {
      owner = { slug: l.slug, track: t }
      break
    }
  }
  const p = presetIndex ?? (owner?.track.preset as number | undefined) ?? 0
  const preset = tracer.input.presets[p]
  if (!preset) throw new Error(`${id}: no preset ${p} (has ${tracer.input.presets.length})`)
  const { frames, result } = tracer.run(preset.value)

  // A rule run is a stretch of consecutive frames on the same rule. The storyboard groups runs into
  // film chapters (usually 3-5); runs keep the film <-> Stage frame sync exact.
  const ruleRuns: Array<{ at: string; rule: string; from: number; to: number }> = []
  frames.forEach((f, i) => {
    const last = ruleRuns[ruleRuns.length - 1]
    if (last && last.at === f.at) last.to = i
    else ruleRuns.push({ at: f.at, rule: tracer.anchors[f.at] ?? f.at, from: i, to: i })
  })
  const tags = ((owner?.track.predict as Json | undefined)?.tags as string[] | undefined) ?? []
  const predicts = frames
    .map((f, i) => ({ frame: i, ...f.predict }))
    .filter((x) => x.tag !== undefined && (tags.length === 0 || tags.includes(x.tag as string)))

  const data = {
    tracer: id,
    title: tracer.title,
    label: owner?.track.label ?? tracer.title,
    lesson: owner?.slug ?? null,
    anchors: tracer.anchors,
    vars: tracer.vars,
    preset: { index: p, label: preset.label, value: preset.value },
    result,
    frames,
    ruleRuns,
    predicts,
  }
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'trace.json'), JSON.stringify(data, null, 2))
  console.log(`${id}: ${frames.length} frames, ${ruleRuns.length} rule runs, ${predicts.length} predict points -> ${join(outDir, 'trace.json')}`)
}

async function main() {
  if (args.includes('--list')) {
    let lessons = 0
    let tracks = 0
    const tracers = new Set<string>()
    for (const l of lessonsInOrder()) {
      const lesson = readLesson(l.slug)
      const ts = ((lesson?.stage as Json | undefined)?.tracks as Json[] | undefined) ?? []
      lessons += lesson ? 1 : 0
      tracks += ts.length
      console.log(`lesson  ${l.slug.padEnd(24)} ${l.title}${lesson ? '' : '   (no lesson JSON)'}`)
      ts.forEach((t) => {
        const dup = tracers.has(String(t.tracer))
        tracers.add(String(t.tracer))
        console.log(`  short ${String(t.tracer).padEnd(42)} ${t.label}${dup ? '   (same tracer as an earlier short: film it once)' : ''}${TRACER_IDS.includes(t.tracer as never) ? '' : '   (no tracer)'}`)
      })
    }
    console.log(`\n${lessons} lesson films + ${tracers.size} algorithm shorts (${tracks} tracks; repeats share one film)`)
    return
  }

  const lessonSlug = flag('--lesson')
  if (lessonSlug) {
    const lesson = readLesson(lessonSlug)
    if (!lesson) throw new Error(`no content/topics/${lessonSlug}.json`)
    const meta = lessonsInOrder().find((l) => l.slug === lessonSlug)
    const out = flag('--out') ?? resolve(ROOT, 'films', '_lessons', lessonSlug, 'data')
    mkdirSync(out, { recursive: true })
    const keep = ['slug', 'hook', 'shape', 'mentalModel', 'stage', 'recognise', 'template', 'examples', 'conceptQuiz', 'practice']
    writeFileSync(join(out, 'lesson.json'), JSON.stringify({ meta, ...Object.fromEntries(keep.map((k) => [k, lesson[k]])) }, null, 2))
    console.log(`${lessonSlug}: lesson.json -> ${out}`)
    for (const t of ((lesson.stage as Json).tracks as Json[]) ?? []) {
      await exportTrack(String(t.tracer), t.preset as number | undefined, join(out, String(t.id)))
    }
    return
  }

  const id = args.find((a) => !a.startsWith('--') && a.includes('/'))
  if (!id) {
    console.error('usage: export-frames.ts --list | <topic/algo> [--preset N] [--out dir] | --lesson <slug> [--out dir]')
    process.exit(2)
  }
  const preset = flag('--preset')
  await exportTrack(id, preset === undefined ? undefined : Number(preset), flag('--out') ?? defaultOut(id))
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
