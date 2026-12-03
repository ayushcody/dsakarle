#!/usr/bin/env node
/**
 * check-storyboard.mjs — Gate 1 truth check for a DSA Karle film storyboard.
 *
 *   node films/_kit/check-storyboard.mjs <film_dir> [--json]
 *
 * Loads <film_dir>/storyboard.json and the trace(s) it names (plus data/lesson.json, or the
 * lesson's films/_lessons/<slug>/data/lesson.json for a short) and verifies:
 *   - schema basics (id, kind, title, lesson, voice, trace, scenes, beats) and beat count per kind
 *   - every beat has 40–150 words of narration
 *   - frame ranges are in bounds and move only forward per track (no frame shown twice)
 *   - every shown frame N has a cue `fN` whose phrase occurs verbatim in the narration,
 *     the fN phrases occur in frame order, and no fN cue points outside the beat's range
 *   - the answer frame (the last frame, and the last frame whose scene marks `found`) is shown
 *     for every track the film shows
 *   - predict pauses sit on a shown frame that carries a `predict` in the trace, with that tag,
 *     listed in the trace's `predicts`, and in the lesson track's predict tags
 *   - rule cues `r_<anchor>` name a real anchor and say its rule text (nums[right] -> "nums of right")
 *   - every number in a beat's narration or on_screen text (digits or number words) comes from
 *     that beat's frames (cells, indices, length, window bounds and size, pointers, vars, gauge,
 *     annotations, say, the predict prompt, trace result), a declared `still`, or the beat's
 *     `numbers_ok` allowlist. An allowlist entry may be a string (a stated reason, reported as
 *     unverified) or { "why": "...", "from": "<source>:<path>" }, which the checker resolves and
 *     verifies. Sources: `trace` (or a track id) for a trace, `lesson` for lesson.json.
 *     Paths are dot-separated; `length` gives an array's length or an object's key count.
 *   - estimated duration per beat at 155 wpm, +0.5 s air, +5 s for a predict hold; total within
 *     the format's range (short 60–120 s, lesson 180–300 s)
 * Exit code 1 on any error. Warnings do not fail.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const WPM = 155
const AIR_S = 0.5
const PREDICT_HOLD_S = 5
const FORMAT = {
  short: { beats: [4, 7], seconds: [60, 120], predicts: [1, 2] },
  lesson: { beats: [10, 18], seconds: [180, 300], predicts: [1, 2] },
}

const args = process.argv.slice(2)
const filmDir = args.find((a) => !a.startsWith('--'))
const asJson = args.includes('--json')
if (!filmDir) {
  console.error('usage: node films/_kit/check-storyboard.mjs <film_dir> [--json]')
  process.exit(2)
}
const kitDir = path.dirname(fileURLToPath(import.meta.url))
const errors = []
const warnings = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)
const warn = (where, msg) => warnings.push(`${where}: ${msg}`)
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))

// ---------------------------------------------------------------------------- load
const sbPath = path.join(filmDir, 'storyboard.json')
const sb = readJson(sbPath)
for (const f of ['id', 'kind', 'title', 'lesson', 'voice', 'trace', 'scenes']) {
  if (sb[f] === undefined) err('storyboard', `missing field "${f}"`)
}
if (sb.voice && sb.voice !== 'Charon') warn('storyboard', `voice is "${sb.voice}", the pilot default is "Charon"`)
const fmt = FORMAT[sb.kind]
if (!fmt) err('storyboard', `kind must be "short" or "lesson", got "${sb.kind}"`)

const traceMap = typeof sb.trace === 'string' ? { trace: sb.trace } : sb.trace || {}
const traces = {}
for (const [id, rel] of Object.entries(traceMap)) {
  const p = path.join(filmDir, rel)
  if (!fs.existsSync(p)) err('storyboard', `trace "${id}" not found at ${rel}`)
  else traces[id] = readJson(p)
}
const mainTrack = sb.main_track || Object.keys(traceMap)[0]
if (!traces[mainTrack]) err('storyboard', `main track "${mainTrack}" has no trace`)

let lesson = null
for (const p of [
  path.join(filmDir, 'data', 'lesson.json'),
  path.join(kitDir, '..', '_lessons', sb.lesson || '', 'data', 'lesson.json'),
]) {
  if (fs.existsSync(p)) {
    lesson = readJson(p)
    break
  }
}
if (!lesson) warn('storyboard', 'no lesson.json found; lesson predict tags and lesson: sources are not checked')
const lessonTrackFor = (trace) => lesson?.stage?.tracks?.find((t) => t.tracer === trace?.tracer)

// ---------------------------------------------------------------------------- numbers
const UNITS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
}
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }
const isNumWord = (w) => w in UNITS || w in TENS || w === 'hundred' || w === 'thousand'

/** Every number mentioned in a text, as canonical strings ("3000", "-2", "12.75"). */
function numbersIn(text) {
  const out = []
  if (!text) return out
  const tokens = text.toLowerCase().match(/-?\d+(?:,\d{3})*(?:\.\d+)?|[a-z]+(?:-[a-z]+)*|[^\sa-z0-9]/g) || []
  let run = null // { total, current }
  const flush = () => {
    if (run) out.push(String(run.total + run.current))
    run = null
  }
  for (const tok of tokens) {
    if (/^-?\d/.test(tok)) {
      flush()
      out.push(String(Number(tok.replace(/,/g, ''))))
      continue
    }
    const parts = tok.split('-')
    if (/^[a-z]/.test(tok) && parts.every(isNumWord)) {
      run = run || { total: 0, current: 0 }
      for (const w of parts) {
        if (w in UNITS) run.current += UNITS[w]
        else if (w in TENS) run.current += TENS[w]
        else if (w === 'hundred') run.current = (run.current || 1) * 100
        else if (w === 'thousand') {
          run.total += (run.current || 1) * 1000
          run.current = 0
        }
      }
      continue
    }
    flush()
  }
  flush()
  return out
}

/** Numbers a value contributes to the pool (numbers, strings' digits, arrays, objects). */
function harvest(v, pool) {
  if (v === null || v === undefined || typeof v === 'boolean') return
  if (typeof v === 'number') pool.add(String(v))
  else if (typeof v === 'string') numbersIn(v).forEach((n) => pool.add(n))
  else if (Array.isArray(v)) {
    pool.add(String(v.length))
    v.forEach((x) => harvest(x, pool))
  } else if (typeof v === 'object') Object.values(v).forEach((x) => harvest(x, pool))
}

function scenePool(scene, pool) {
  if (!scene) return
  const cells = scene.cells || []
  cells.forEach((c, i) => {
    harvest(c, pool)
    pool.add(String(i))
  })
  pool.add(String(cells.length))
  if (scene.window) {
    pool.add(String(scene.window.start))
    pool.add(String(scene.window.end))
    pool.add(String(scene.window.end - scene.window.start + 1))
  }
  ;(scene.pointers || []).forEach((p) => pool.add(String(p.index)))
  ;(scene.marks || []).forEach((m) => pool.add(String(m.index)))
  ;(scene.annotations || []).forEach((a) => harvest(a.text, pool))
}

function framePool(trace, from, to) {
  const pool = new Set()
  for (let i = from; i <= to; i++) {
    const f = trace.frames[i]
    if (!f) continue
    scenePool(f.scene, pool)
    harvest(f.vars, pool)
    harvest(f.gauge, pool)
    harvest(f.say, pool)
    if (f.predict) harvest([f.predict.prompt, f.predict.options, f.predict.why], pool)
  }
  harvest(trace.result, pool)
  return pool
}

function resolveSource(spec) {
  const m = /^([a-z0-9-]+):(.*)$/i.exec(spec || '')
  if (!m) return { ok: false, why: `bad source "${spec}" (use <source>:<path>)` }
  const [, src, p] = m
  let root
  if (src === 'lesson') root = lesson
  else if (src === 'trace') root = traces[mainTrack]
  else root = traces[src]
  if (!root) return { ok: false, why: `unknown source "${src}"` }
  let cur = root
  for (const seg of p.split('.').filter(Boolean)) {
    if (seg === 'length' && cur && typeof cur === 'object') cur = Array.isArray(cur) ? cur.length : Object.keys(cur).length
    else if (cur && typeof cur === 'object' && seg in cur) cur = cur[seg]
    else return { ok: false, why: `path "${p}" not found in ${src}` }
  }
  return { ok: true, value: cur }
}

// ---------------------------------------------------------------------------- rules text
const ruleNorm = (s) =>
  s
    .toLowerCase()
    .replace(/(\w+)\[(\w+)\]/g, '$1 of $2')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// ---------------------------------------------------------------------------- walk beats
const lastShown = {} // track -> last frame index shown
const shown = {} // track -> Set
const rows = []
const chapters = []
let predictCount = 0
let mainPredicts = 0
let unverifiedAllow = 0
let beatCount = 0
let total = 0

for (const scene of sb.scenes || []) {
  if (scene.chapter !== undefined) {
    if (scene.chapter.split(/\s+/).length > 5) err(`scene ${scene.id}`, `chapter title "${scene.chapter}" is over 5 words`)
    chapters.push({ title: scene.chapter, startBeat: scene.beats?.[0]?.id, frames: [] })
  } else if (chapters.length === 0) warn(`scene ${scene.id}`, 'the first scene has no chapter; the chapter rail will start late')
  if (!['stage', 'page', 'split'].includes(scene.layout)) err(`scene ${scene.id}`, `layout must be stage, page or split`)

  for (const beat of scene.beats || []) {
    beatCount++
    const where = `beat ${beat.id}`
    for (const f of ['id', 'speaker', 'narration', 'cues', 'on_screen']) {
      if (beat[f] === undefined) err(where, `missing field "${f}"`)
    }
    if (beat.speaker && !['narrator', 'character'].includes(beat.speaker)) err(where, `speaker must be narrator or character`)
    if (beat.speaker === 'character' && sb.kind === 'short') err(where, 'shorts never use the character')
    const text = beat.narration || ''
    const words = text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length
    if (words < 40 || words > 150) err(where, `${words} words (needs 40–150)`)
    const cues = beat.cues || {}
    for (const [name, phrase] of Object.entries(cues)) {
      if (!text.includes(phrase)) err(where, `cue ${name} phrase "${phrase}" is not in the narration verbatim`)
    }

    // frames
    const track = beat.track || mainTrack
    const trace = traces[track]
    let pool = new Set()
    let frameLabel = '—'
    if (beat.frames !== undefined) {
      if (!trace) err(where, `track "${track}" has no trace`)
      else {
        const [from, to] = beat.frames
        const n = trace.frames.length
        frameLabel = track === mainTrack ? `${from}–${to}` : `${track} ${from}–${to}`
        if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to >= n || from > to) {
          err(where, `frames [${from}, ${to}] out of bounds (trace has ${n} frames) or reversed`)
        } else {
          if (lastShown[track] !== undefined && from <= lastShown[track]) {
            err(where, `frames go backwards or repeat: starts at ${from} after frame ${lastShown[track]} was shown`)
          } else if (lastShown[track] !== undefined && from > lastShown[track] + 1) {
            warn(where, `skips frames ${lastShown[track] + 1}–${from - 1} of ${track}`)
          }
          lastShown[track] = to
          shown[track] = shown[track] || new Set()
          let lastPos = -1
          for (let i = from; i <= to; i++) {
            shown[track].add(i)
            const phrase = cues[`f${i}`]
            if (phrase === undefined) {
              err(where, `frame ${i} is shown but has no cue f${i}`)
              continue
            }
            const pos = text.indexOf(phrase, lastPos + 1)
            if (pos === -1 && text.includes(phrase)) err(where, `cue f${i} "${phrase}" comes before the previous frame's cue`)
            else lastPos = pos
          }
          for (const name of Object.keys(cues)) {
            const m = /^f(\d+)$/.exec(name)
            if (m && (Number(m[1]) < from || Number(m[1]) > to)) err(where, `cue ${name} is outside frames [${from}, ${to}]`)
          }
          if (chapters.length) chapters[chapters.length - 1].frames.push(from, to)
          pool = framePool(trace, from, to)
        }
      }
    } else {
      for (const name of Object.keys(cues)) if (/^f\d+$/.test(name)) err(where, `cue ${name} but the beat shows no frames`)
    }

    // rule cues
    for (const [name, phrase] of Object.entries(cues)) {
      const m = /^r_(.+)$/.exec(name)
      if (!m) continue
      const anchors = (trace || traces[mainTrack])?.anchors || {}
      if (!(m[1] in anchors)) err(where, `rule cue ${name}: no anchor "${m[1]}" in ${track}`)
      else if (ruleNorm(phrase) !== ruleNorm(anchors[m[1]])) {
        err(where, `rule cue ${name} "${phrase}" does not say the rule "${anchors[m[1]]}"`)
      }
    }

    // predict
    if (beat.predict) {
      predictCount++
      if (track === mainTrack) mainPredicts++
      const { frame, tag } = beat.predict
      const [from, to] = beat.frames || [NaN, NaN]
      if (!(frame >= from && frame <= to)) err(where, `predict frame ${frame} is not inside the beat's frames`)
      else if (frame !== to) warn(where, `predict frame ${frame} is not the beat's last frame; the answer would be narrated before the pause`)
      const f = trace?.frames?.[frame]
      if (!f?.predict) err(where, `frame ${frame} has no predict in the trace`)
      else if (f.predict.tag !== tag) err(where, `frame ${frame}'s predict tag is "${f.predict.tag}", not "${tag}"`)
      if (!(trace?.predicts || []).some((p) => p.frame === frame && p.tag === tag)) {
        err(where, `predict (${frame}, ${tag}) is not in the trace's predicts list`)
      }
      const lt = lessonTrackFor(trace)
      if (lt?.predict?.tags && !lt.predict.tags.includes(tag)) err(where, `tag "${tag}" is not in the lesson track's predict tags`)
      if (f?.predict) pool = new Set([...pool, ...(() => { const s = new Set(); harvest(f.predict, s); return s })()])
    }

    // still (a non-trace picture, e.g. lesson:shape.scene)
    if (beat.still) {
      const r = resolveSource(beat.still)
      if (!r.ok) err(where, `still: ${r.why}`)
      else scenePool(r.value, pool)
    }

    // numbers
    const allow = beat.numbers_ok || {}
    const allowed = new Set()
    for (const [num, entry] of Object.entries(allow)) {
      const canon = String(Number(num))
      if (typeof entry === 'string') {
        unverifiedAllow++
        allowed.add(canon)
        continue
      }
      const r = resolveSource(entry.from)
      if (!r.ok) {
        err(where, `numbers_ok ${num}: ${r.why}`)
        continue
      }
      const s = new Set()
      harvest(r.value, s)
      if (!s.has(canon)) err(where, `numbers_ok ${num}: ${entry.from} does not contain ${num} (got ${JSON.stringify(r.value).slice(0, 80)})`)
      else allowed.add(canon)
    }
    const used = new Set()
    for (const field of ['narration', 'on_screen']) {
      for (const n of numbersIn(beat[field])) {
        used.add(n)
        if (!pool.has(n) && !allowed.has(n)) {
          err(where, `number ${n} in ${field} is not in this beat's frames${beat.still ? ' or still' : ''} and not in numbers_ok`)
        }
      }
    }
    for (const num of Object.keys(allow)) {
      if (!used.has(String(Number(num)))) warn(where, `numbers_ok ${num} is never said or shown`)
    }

    const secs = (words / WPM) * 60 + AIR_S + (beat.predict ? PREDICT_HOLD_S : 0)
    total += secs
    rows.push({
      beat: beat.id,
      chapter: chapters.length ? chapters[chapters.length - 1].title : '',
      frames: frameLabel,
      words,
      secs,
      predict: beat.predict ? `${beat.predict.frame} ${beat.predict.tag}` : '',
      first: (text.match(/^.*?[.?!](\s|$)/) || [text])[0].trim(),
    })
  }
}

// ---------------------------------------------------------------------------- film-level
if (fmt) {
  if (beatCount < fmt.beats[0] || beatCount > fmt.beats[1]) err('film', `${beatCount} beats (a ${sb.kind} needs ${fmt.beats.join('–')})`)
  if (total < fmt.seconds[0] || total > fmt.seconds[1]) err('film', `estimated ${total.toFixed(1)} s (a ${sb.kind} needs ${fmt.seconds.join('–')} s)`)
  if (predictCount > fmt.predicts[1]) err('film', `${predictCount} predict pauses (at most ${fmt.predicts[1]})`)
  if (predictCount < fmt.predicts[0]) warn('film', 'no predict pause')
  if (sb.kind === 'lesson' && mainPredicts !== 1) err('film', `the lesson film's main run needs exactly 1 predict pause, has ${mainPredicts}`)
}
for (const [track, set] of Object.entries(shown)) {
  const trace = traces[track]
  const last = trace.frames.length - 1
  if (!set.has(last)) err('film', `${track}: the last frame (${last}) is never shown`)
  let lastFound = -1
  trace.frames.forEach((f, i) => {
    if ((f.scene?.marks || []).some((m) => m.role === 'found')) lastFound = i
  })
  if (lastFound >= 0 && !set.has(lastFound)) err('film', `${track}: the answer frame ${lastFound} (marks found) is never shown`)
}
if (!shown[mainTrack]) err('film', `no frame of the main track "${mainTrack}" is shown`)

// ---------------------------------------------------------------------------- report
const mmss = (s) => { const r = Math.round(s); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}` }
const chapterOut = chapters.map((c) => ({
  title: c.title,
  frames: c.frames.length ? `${Math.min(...c.frames)}–${Math.max(...c.frames)}` : '—',
}))
if (asJson) {
  console.log(JSON.stringify({ id: sb.id, total, chapters: chapterOut, rows, errors, warnings }, null, 2))
} else {
  console.log(`${sb.id} (${sb.kind}): ${beatCount} beats, ${predictCount} predict pause(s), est. ${total.toFixed(1)} s (${mmss(total)}) at ${WPM} wpm`)
  console.log('')
  console.log('beat      chapter                    frames         words   est. s   predict')
  for (const r of rows) {
    console.log(
      `${r.beat.padEnd(9)} ${r.chapter.slice(0, 26).padEnd(26)} ${r.frames.padEnd(14)} ${String(r.words).padStart(5)}   ${r.secs.toFixed(1).padStart(6)}   ${r.predict}`,
    )
  }
  console.log('')
  console.log('chapters: ' + chapterOut.map((c) => `${c.title} [${c.frames}]`).join(' · '))
  if (unverifiedAllow) console.log(`numbers_ok entries with a stated reason only (not machine-verified): ${unverifiedAllow}`)
  for (const w of warnings) console.log(`WARN  ${w}`)
  for (const e of errors) console.log(`ERROR ${e}`)
  console.log(errors.length ? `\nFAIL (${errors.length} error(s))` : '\nPASS')
}
process.exit(errors.length ? 1 : 0)
