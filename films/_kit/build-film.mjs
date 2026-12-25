#!/usr/bin/env node
// DSA Karle film build: storyboard + trace(s) + word timings → a HyperFrames project + manifest.
//
//   node films/_kit/build-film.mjs <film_dir> [--stage <film-stage.js>] [--quiet]
//
// Reads   <film_dir>/storyboard.json, the trace(s) it names (paths relative to film_dir),
//         <film_dir>/build/words/<beatId>.json and <film_dir>/audio/<beatId>.wav when present.
// Writes  <film_dir>/video/            HyperFrames project (index.html, assets/, hyperframes.json, meta.json, package.json)
//         <film_dir>/out/manifest.partial.json
// Exits non-zero with every problem listed when the storyboard breaks a rule (see lib/plan.mjs).

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { CHROME_CSS, LAYOUT, MIN_TEXT } from './chrome.js'
import { STILL_FIT, planStage, stageFit, stillStageOpts, trackCards } from './lib/fit.js'
import { loadGlyph } from './lib/glyph.mjs'
import { FilmError, buildPlan } from './lib/plan.mjs'

const KIT = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(KIT, '../..')
const FILMS = path.resolve(KIT, '..')
const HF_VERSION = '0.10.10'

const readJson = (f, what) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'))
  } catch (e) {
    throw new FilmError(`cannot read ${what} (${f}): ${e.message}`)
  }
}

/** Duration of a PCM WAV from its header (fmt byte rate + data chunk size). */
export function wavDuration(file) {
  const b = readFileSync(file)
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') return null
  let off = 12
  let byteRate = 0
  while (off + 8 <= b.length) {
    const id = b.toString('ascii', off, off + 4)
    const size = b.readUInt32LE(off + 4)
    if (id === 'fmt ') byteRate = b.readUInt32LE(off + 16)
    if (id === 'data' && byteRate) return Math.min(size, b.length - off - 8) / byteRate
    off += 8 + size + (size % 2)
  }
  return null
}

/**
 * Stage text after the panel fit (film-stage texts() lists every <text> with its svg px; fit.js has already
 * set the stage's text floor for this track's scale). Every stage text must be ≥ MIN_TEXT px on the
 * canvas: the stage has no eyebrow-class text, so there is no exemption. Checks every frame a track shows
 * and every still a page beat shows. Returns the failures (build-film throws on any).
 */
async function auditStageText(stageSrc, plan) {
  const mod = await import(pathToFileURL(stageSrc).href)
  if (typeof mod.createStage !== 'function') throw new FilmError(`${stageSrc} does not export createStage`)
  const out = []
  const check = (st, scenes, fit, where) => {
    const small = new Map()
    for (const [n, sc] of scenes) {
      for (const tx of st.texts(sc) || []) {
        const eff = tx.px * fit
        if (eff >= MIN_TEXT - 0.01) continue
        const key = tx.what || 'text'
        const cur = small.get(key)
        if (!cur || eff < cur.px) small.set(key, { px: eff, text: tx.text, frame: n })
      }
    }
    for (const [what, v] of small) out.push(`stage text "${what}" is ${v.px.toFixed(1)} px on screen (${where}, frame ${v.frame}, "${v.text}"; fit ${fit.toFixed(2)}): below ${MIN_TEXT} px`)
  }
  plan.stageLayout = {}
  for (const [k, tr] of Object.entries(plan.tracks)) {
    const st = mod.createStage(null, { scale: 2, density: plan.density, paper: false })
    if (typeof st.texts !== 'function') continue
    const scenes = tr.frames.map((f) => f.scene)
    // panel or wide stage, and the band kept clear under the scene for the predict card (lib/fit.js planStage)
    const sl = planStage(st, tr, { cards: trackCards(plan, k) })
    const { fit, ok } = sl
    // the runtime places the stage from this (same numbers as the audit; no search in the browser)
    plan.stageLayout[k] = { layout: sl.layout, panel: sl.panel, strip: sl.strip, pad: sl.pad, foot: sl.foot, side: sl.side, fit: sl.fit, floor: sl.floor, aspect: sl.aspect, w: sl.w, h: sl.h, x0: sl.x0, x1: sl.x1, y0: sl.y0, y1: sl.y1 }
    if (!ok) out.push(`track ${k}: the scene is too dense to seat 32 px text even on the wide stage (${sl.panel.w}×${sl.panel.h}); it needs fewer or shorter labels per frame`)
    if (sl.side && !sl.side.fits) out.push(`track ${k}: the rule rail and "what it remembers" do not fit the side column even with one-line rules and 48 px rows`)
    const shown = [...new Set((plan.frameEvents[k] || []).map((e) => e.frame))].sort((a, b) => a - b)
    check(st, shown.map((n) => [n, scenes[n]]), fit, `track ${k}`)
  }
  // page beats that show one scene (the runtime fits each still to the full-width card)
  const STILL = { w: LAYOUT.side.x + LAYOUT.side.w - LAYOUT.panel.x, h: LAYOUT.panel.h }
  for (const s of plan.segments) {
    if (!s.still) continue
    const st = mod.createStage(null, stillStageOpts(plan, s.still))
    const { fit, ok } = stageFit(st, [s.still.scene], STILL, STILL_FIT)
    if (!ok) out.push(`still in ${s.scene || 'page beat'}: the scene is too dense to seat 32 px text in the still card`)
    check(st, [['still', s.still.scene]], fit, `still in ${s.scene || 'page beat'}`)
  }
  return out
}

const humanise = (slug) => String(slug || '').replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export async function buildFilm(filmDir, opts = {}) {
  filmDir = path.resolve(filmDir)
  const sb = readJson(path.join(filmDir, 'storyboard.json'), 'storyboard')
  for (const k of ['id', 'kind', 'title', 'lesson', 'voice', 'trace', 'scenes']) if (sb[k] === undefined) throw new FilmError(`storyboard is missing "${k}"`)
  if (!['short', 'lesson'].includes(sb.kind)) throw new FilmError(`storyboard kind must be "short" or "lesson", got "${sb.kind}"`)

  // ---- traces
  const traceSpec = typeof sb.trace === 'string' ? { main: sb.trace } : sb.trace
  const traces = {}
  const tracePaths = {}
  for (const [k, rel] of Object.entries(traceSpec)) {
    const f = path.resolve(filmDir, rel)
    traces[k] = readJson(f, `trace "${k}"`)
    if (!Array.isArray(traces[k].frames)) throw new FilmError(`trace "${k}" (${f}) has no frames`)
    tracePaths[k] = f
  }

  // ---- words and audio (optional)
  const words = {}
  const audio = {}
  const allBeats = sb.scenes.flatMap((s) => s.beats || [])
  for (const b of allBeats) {
    const wf = path.join(filmDir, 'build/words', `${b.id}.json`)
    words[b.id] = existsSync(wf) ? readJson(wf, `word timings for ${b.id}`) : null
    const af = path.join(filmDir, 'audio', `${b.id}.wav`)
    if (existsSync(af)) {
      const d = wavDuration(af)
      if (d === null) throw new FilmError(`audio/${b.id}.wav is not a PCM WAV`)
      audio[b.id] = { src: `assets/audio/${b.id}.wav`, duration: d, file: af }
    }
  }

  // ---- lesson context: eyebrow, cost, glyph
  const lessonFile = [path.join(filmDir, 'data/lesson.json'), path.join(FILMS, '_lessons', sb.lesson, 'data/lesson.json')].find(existsSync)
  const lesson = lessonFile ? readJson(lessonFile, 'lesson') : null
  const lessonTitle = lesson?.meta?.title || humanise(sb.lesson)
  const eyebrow = sb.eyebrow ?? (sb.kind === 'lesson' ? 'Lesson' : lessonTitle)
  const tmpl = lesson?.template
  // The lesson template's cost describes the lesson's template tracer. A lesson film uses it; a short uses it only when the
  // short IS that tracer. Other shorts must give their own `cost` (with a source in research.md) or show no cost card.
  const tmplFits = tmpl && (tmpl.time || tmpl.space) && (sb.kind === 'lesson' || !tmpl.tracer || tmpl.tracer === sb.id)
  const cost = sb.cost || (tmplFits ? { time: tmpl.time, space: tmpl.space } : null)
  let glyph = null
  const warnings = []
  try {
    glyph = await loadGlyph(REPO, sb.glyph || sb.lesson)
    if (!glyph) warnings.push(`no glyph "${sb.glyph || sb.lesson}" in components/glyph/paths.ts; the title tile is empty`)
  } catch (e) {
    warnings.push(`glyph not loaded (${e.message}); the title tile is empty`)
  }

  const { plan, manifest, summary, warnings: w2 } = buildPlan(sb, traces, { words, audio, glyph, eyebrow, cost, lesson })
  warnings.push(...w2)

  // ---- stage renderer
  const stageSrc = opts.stage ? path.resolve(opts.stage) : path.join(KIT, 'film-stage.js')
  if (!existsSync(stageSrc)) throw new FilmError(`film-stage.js not found at ${stageSrc} (pass --stage <file> to use another renderer)`)
  const textFails = await auditStageText(stageSrc, plan)
  if (textFails.length) throw new FilmError(`text under ${MIN_TEXT} px on the 1920×1080 canvas:\n  ${textFails.join('\n  ')}`)

  // ---- write the HyperFrames project
  const video = path.join(filmDir, 'video')
  mkdirSync(video, { recursive: true })
  for (const f of ['assets', 'index.html']) rmSync(path.join(video, f), { recursive: true, force: true })
  const A = (...p) => path.join(video, 'assets', ...p)
  for (const d of ['kit/lib', 'vendor', 'fonts', 'data', ...(Object.keys(audio).length ? ['audio'] : [])]) mkdirSync(A(d), { recursive: true })
  copyFileSync(path.join(KIT, 'chrome.js'), A('kit/chrome.js'))
  copyFileSync(path.join(KIT, 'stage-geom.js'), A('kit/stage-geom.js'))
  copyFileSync(stageSrc, A('kit/film-stage.js'))
  copyFileSync(path.join(KIT, 'lib/film-runtime.js'), A('kit/lib/film-runtime.js'))
  copyFileSync(path.join(KIT, 'lib/fit.js'), A('kit/lib/fit.js'))
  copyFileSync(path.join(KIT, 'template/vendor/gsap.min.js'), A('vendor/gsap.min.js'))
  for (const f of readdirSync(path.join(KIT, 'fonts'))) copyFileSync(path.join(KIT, 'fonts', f), A('fonts', f))
  for (const [k, f] of Object.entries(tracePaths)) copyFileSync(f, A('data', `${k}.trace.json`))
  for (const [id, a] of Object.entries(audio)) copyFileSync(a.file, A('audio', `${id}.wav`))
  writeFileSync(A('film-data.js'), `// Generated by build-film.mjs: the film plan (segments, frame events, cues) and the slim traces.\nexport default ${JSON.stringify(plan)}\n`)

  const themeCss = readFileSync(path.join(KIT, 'film-theme.css'), 'utf8').replace(/url\('fonts\//g, "url('assets/fonts/")
  const audioTags = plan.audio
    .map((a, i) => `      <audio id="${a.id}" src="${a.src}" data-start="${a.start}" data-duration="${a.duration}" data-track-index="${1 + (i % 2)}" data-volume="0.708"></audio>`)
    .join('\n')
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const html = readFileSync(path.join(KIT, 'template/index.html'), 'utf8')
    .replace('{{TITLE}}', esc(sb.title))
    .replace('{{THEME_CSS}}', themeCss)
    .replace('{{CHROME_CSS}}', CHROME_CSS)
    .replaceAll('{{DURATION}}', String(plan.duration))
    .replace('{{AUDIO}}', audioTags)
  writeFileSync(path.join(video, 'index.html'), html)
  const slug = sb.id.replace(/\//g, '__')
  writeFileSync(path.join(video, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { assets: 'assets' } }, null, 2) + '\n')
  writeFileSync(path.join(video, 'meta.json'), JSON.stringify({ id: `film-${slug}`, name: sb.title }, null, 2) + '\n')
  writeFileSync(path.join(video, 'package.json'), JSON.stringify({
    name: `film-${slug.replace(/[^a-z0-9-]/gi, '-').toLowerCase()}`, private: true, type: 'module',
    scripts: {
      lint: `npx --yes hyperframes@${HF_VERSION} lint .`,
      'render:light': `npx --yes hyperframes@${HF_VERSION} render --fps 30 --quality delivery --variables '{"theme":"light"}' -o ../out/light.mp4`,
      'render:dark': `npx --yes hyperframes@${HF_VERSION} render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4`,
    },
  }, null, 2) + '\n')

  // ---- manifest
  mkdirSync(path.join(filmDir, 'out'), { recursive: true })
  writeFileSync(path.join(filmDir, 'out/manifest.partial.json'), JSON.stringify(manifest, null, 2) + '\n')
  return { plan, manifest, summary, warnings, video }
}

const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`

export function printSummary({ summary, warnings, video, manifest }) {
  const L = []
  L.push(`${manifest.id} (${manifest.kind}) → ${video}`)
  L.push(`beats: ${summary.beats.length}${summary.estimated ? ' (durations estimated at 155 wpm; no audio/words yet)' : ''}`)
  for (const b of summary.beats) {
    L.push(`  ${b.id.padEnd(8)} ${b.layout.padEnd(5)} ${fmt(b.t0)}–${fmt(b.t1)}  ${(b.t1 - b.t0).toFixed(1).padStart(5)} s  ${String(b.words).padStart(3)} words${b.estimated ? ' ~' : ''}${b.frames.length ? `  frames ${b.frames[0]}–${b.frames[b.frames.length - 1]}` : ''}`)
  }
  L.push(`total: ${fmt(summary.duration)} (${summary.duration} s)`)
  L.push('chapters:')
  for (const c of summary.chapters) L.push(`  ${fmt(c.t)}  ${c.title}`)
  L.push(`sync: ${manifest.sync.length} frames · predicts: ${manifest.predicts.length}`)
  for (const w of warnings) L.push(`warning: ${w}`)
  console.log(L.join('\n'))
}

// ---- CLI
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const opts = {}
  let dir = null
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--stage') opts.stage = args[++i]
    else if (args[i] === '--quiet') opts.quiet = true
    else if (args[i] === '-h' || args[i] === '--help') dir = null
    else dir = args[i]
  }
  if (!dir) {
    console.error('usage: node films/_kit/build-film.mjs <film_dir> [--stage <film-stage.js>] [--quiet]')
    process.exit(2)
  }
  try {
    const res = await buildFilm(dir, opts)
    if (!opts.quiet) printSummary(res)
  } catch (e) {
    if (e instanceof FilmError) {
      console.error(`build-film: ${e.message}`)
      process.exit(1)
    }
    throw e
  }
}
