// Storyboard + trace(s) + word timings → a film plan (what the runtime draws, when) and the manifest.
// Pure: no file system access here (build-film.mjs does the I/O), so the self-test can drive it directly.

import { TYPE, checkType } from '../chrome.js'

export const TIMING = {
  wpm: 155, // estimated narration pace
  air: 0.5, // silence after each beat
  predictHold: 5, // a predict pause holds this long in the file
  title: 2.4, // title card before the first beat
  end: 3.5, // end card after the last beat
  xfade: 0.3, // scene to scene crossfade
  tween: 0.5, // frame N-1 → N
}

export class FilmError extends Error {}

// Speech transcribers spell numbers out ("nine", "twenty one") while storyboards write digits, so both
// sides are normalised to digits before cues are matched.
const UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }
const NUM = Object.fromEntries([...UNITS.map((w, i) => [w, i]), ...Object.entries(TENS), ['hundred', 100]])
const norm = (w) => {
  const s = String(w).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '')
  return s in NUM ? String(NUM[s]) : s
}
/** Merge "20" "1" (from "twenty one") into "21". Keeps a parallel index map so timings stay aligned. */
function mergeTens(toks) {
  const out = [], from = []
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], n = toks[i + 1]
    if (/^[2-9]0$/.test(t) && n && /^[1-9]$/.test(n)) { out.push(String(Number(t) + Number(n))); from.push(i); i++; continue }
    out.push(t); from.push(i)
  }
  return { out, from }
}
export const tokens = (text) => mergeTens(String(text || '').split(/\s+/).map(norm).filter(Boolean)).out

/**
 * Index of the first occurrence of `phrase`'s tokens inside `hay` (array of normalised tokens), or -1.
 * Tries, in order: an exact token match; the same characters split differently ("513" vs "5 1 3",
 * "youre" vs "you re"); and, only when `fuzzy` (matching transcribed audio, never the script), one
 * misheard token in a phrase of 4+ tokens ("of" heard as "off", "big" as "bag").
 */
export function findPhrase(hay, phrase, from = 0, fuzzy = false) {
  const ph = tokens(phrase)
  if (ph.length === 0) return -1
  const start = Math.max(0, from)
  outer: for (let i = start; i + ph.length <= hay.length; i++) {
    for (let j = 0; j < ph.length; j++) if (hay[i + j] !== ph[j]) continue outer
    return i
  }
  const joined = ph.join('')
  for (let i = start; i < hay.length; i++) {
    let acc = ''
    for (let k = i; k < hay.length && acc.length < joined.length; k++) acc += hay[k]
    if (acc === joined) return i
  }
  if (fuzzy && ph.length >= 4) {
    for (let i = start; i + ph.length <= hay.length; i++) {
      let miss = 0
      for (let j = 0; j < ph.length && miss <= 1; j++) if (hay[i + j] !== ph[j]) miss++
      if (miss <= 1) return i
    }
  }
  return -1
}

/** Accepts [{word|text, start, end}] or {words: [...]}; seconds from the start of the beat's audio. */
export function normaliseWords(raw) {
  if (!raw) return null
  const arr = Array.isArray(raw) ? raw : Array.isArray(raw.words) ? raw.words : null
  if (!arr) throw new FilmError('word timings: expected an array of {word, start, end} or {words: [...]}')
  const ws = arr
    .map((w) => ({ w: norm(w.word ?? w.text ?? ''), start: Number(w.start), end: Number(w.end ?? w.start) }))
    .filter((w) => w.w && Number.isFinite(w.start))
  const { out, from } = mergeTens(ws.map((w) => w.w))
  return out.map((t, i) => {
    const a = ws[from[i]], b = ws[(from[i + 1] ?? ws.length) - 1]
    return { w: t, start: a.start, end: b.end }
  })
}

/** Resolve "lesson:shape.scene", "trace:frames.3.scene" or "<track>:frames.3.scene" against the loaded data. */
export function resolveSource(ref, traces, lesson, mainTrack) {
  const i = String(ref).indexOf(':')
  if (i < 0) return { ok: false, why: `"${ref}" is not <source>:<path>` }
  const src = ref.slice(0, i)
  const root = src === 'lesson' ? lesson : src === 'trace' ? traces[mainTrack] : traces[src]
  if (!root) return { ok: false, why: `unknown source "${src}"${src === 'lesson' ? ' (no lesson.json found)' : ''}` }
  let v = root
  for (const k of ref.slice(i + 1).split('.').filter(Boolean)) {
    if (v === null || typeof v !== 'object' || !(k in v)) return { ok: false, why: `"${ref}" has no "${k}"` }
    v = v[k]
  }
  return { ok: true, value: v }
}

const r3 = (x) => Math.round(x * 1000) / 1000
const r2 = (x) => Math.round(x * 100) / 100

/**
 * @param sb storyboard object
 * @param traces {trackId: trace}; a single-trace storyboard uses the track id "main"
 * @param opts {words: {beatId: raw|null}, audio: {beatId: {src, duration}|null}, glyph, eyebrow, cost: {time, space}}
 * @returns {plan, manifest, summary, warnings}
 */
export function buildPlan(sb, traces, opts = {}) {
  const errs = []
  const warnings = []
  const fail = (m) => errs.push(m)
  const T = { ...TIMING, ...(sb.timing || {}) }
  const trackIds = Object.keys(traces)
  if (trackIds.length === 0) throw new FilmError('no trace loaded')
  const mainTrack = sb.main_track || (typeof sb.track === 'string' && traces[sb.track] ? sb.track : trackIds[0])

  // ---- type floor (chrome sizes + storyboard overrides + note sizes)
  const typeSizes = { ...TYPE, ...(sb.type || {}) }
  for (const p of checkType(typeSizes, 'type')) fail(`font size too small: ${p}`)

  if (!Array.isArray(sb.scenes) || sb.scenes.length === 0) throw new FilmError('storyboard has no scenes')

  let t = T.title
  const segments = [{ type: 'title', t0: 0, t1: T.title }]
  const frameEvents = Object.fromEntries(trackIds.map((k) => [k, []]))
  const lastFrame = Object.fromEntries(trackIds.map((k) => [k, -1]))
  const predicts = []
  const notes = []
  const costs = []
  const railReveals = []
  const chapters = []
  const transcript = []
  const audio = []
  const beatsOut = []
  let estimated = false
  let chapterTitle = ''
  const seenBeat = new Set()

  for (const scene of sb.scenes) {
    const layout = scene.layout || 'stage'
    if (!['stage', 'page'].includes(layout)) {
      fail(`scene ${scene.id}: layout "${layout}" is not supported by the kit yet (use stage or page)`)
      continue
    }
    if (scene.chapter) {
      chapters.push({ title: scene.chapter, t: r2(t) })
      chapterTitle = scene.chapter
      if (scene.chapter.split(/\s+/).length > 5) warnings.push(`scene ${scene.id}: chapter title is over 5 words`)
    }
    const sceneT0 = t
    const pageSegs = []
    const sceneCues = {} // cue name → time, for page lines
    for (const beat of scene.beats || []) {
      const id = beat.id
      if (!id) { fail(`scene ${scene.id}: a beat has no id`); continue }
      if (seenBeat.has(id)) fail(`beat ${id}: duplicate id`)
      seenBeat.add(id)
      const track = beat.track || scene.track || mainTrack
      const trace = traces[track]
      if (!trace) { fail(`beat ${id}: unknown track "${track}" (have ${trackIds.join(', ')})`); continue }
      const nFrames = trace.frames.length
      const narr = beat.narration || ''
      const toks = tokens(narr)
      const wc = toks.length
      if (wc > 0 && (wc < 40 || wc > 150)) warnings.push(`beat ${id}: ${wc} words (storyboard rule: 40–150)`)

      // ---- durations
      const words = normaliseWords(opts.words?.[id] ?? null)
      const au = opts.audio?.[id] ?? null
      let speech
      let beatEstimated = false
      if (au && Number.isFinite(au.duration)) speech = au.duration
      else if (words && words.length) speech = Math.max(...words.map((w) => w.end))
      else { speech = (wc / T.wpm) * 60; beatEstimated = true }
      if (beatEstimated && wc > 0) estimated = true
      if (au && !words) warnings.push(`beat ${id}: audio but no word timings; cues are estimated inside the clip`)

      const fr = Array.isArray(beat.frames) ? beat.frames : null
      if (fr && layout === 'page') fail(`beat ${id}: frames [${fr}] on a page-layout scene would never be shown`)
      const pr = beat.predict || null
      let pre = 0
      let post = 0
      if (pr) {
        if (!fr) fail(`beat ${id}: predict without frames`)
        else if (pr.frame === fr[1]) post = T.predictHold
        else if (pr.frame === fr[0]) pre = T.predictHold
        else fail(`beat ${id}: predict frame ${pr.frame} must be the first or last frame of the beat [${fr}] (one voice clip per beat)`)
      }
      const t0 = t
      const audioStart = t0 + pre
      // Frame cues are found in frame order, each after the previous frame's cue (as check-storyboard reads
      // them), so a phrase that also occurs earlier ("save 1" after "save 1, 3") lands on the right words.
      let frameFrom = 0
      let prevFrame = null
      const cueTime = (phrase, name) => {
        const isFrame = /^f\d+$/.test(name)
        const from = isFrame ? frameFrom : 0
        let i
        if (words && words.length) {
          const hay = words.map((w) => w.w)
          i = findPhrase(hay, phrase, from, true)
          if (i < 0 && from > 0 && findPhrase(hay, phrase, 0, true) >= 0) { fail(`beat ${id}: cue ${name} is spoken before the cue of frame ${prevFrame} ("${phrase}")`); return null }
          if (i < 0) { fail(`beat ${id}: cue ${name} "${phrase}" is not in build/words/${id}.json`); return null }
        } else {
          i = findPhrase(toks, phrase, from)
          if (i < 0 && from > 0 && findPhrase(toks, phrase) >= 0) { fail(`beat ${id}: cue ${name} is spoken before the cue of frame ${prevFrame} ("${phrase}")`); return null }
          if (i < 0) { fail(`beat ${id}: cue ${name} "${phrase}" is not in the narration`); return null }
        }
        if (isFrame) { frameFrom = i + 1; prevFrame = name.slice(1) }
        return words && words.length ? audioStart + words[i].start : audioStart + (wc ? (i / wc) * speech : 0)
      }
      const cues = {}
      const cueEntries = Object.entries(beat.cues || {})
      const frameNo = (n) => Number(/^f(\d+)$/.exec(n)?.[1])
      const ordered = [
        ...cueEntries.filter(([n]) => /^f\d+$/.test(n)).sort((a, b) => frameNo(a[0]) - frameNo(b[0])),
        ...cueEntries.filter(([n]) => !/^f\d+$/.test(n)),
      ]
      for (const [name, phrase] of ordered) {
        const ct = cueTime(phrase, name)
        if (ct !== null) { cues[name] = ct; sceneCues[name] = ct }
      }
      let t1
      let predictCard = null
      if (post) {
        const c0 = audioStart + speech + 0.2
        predictCard = [c0, c0 + T.predictHold]
        t1 = c0 + T.predictHold + T.xfade
      } else {
        if (pre) predictCard = [t0 + 0.2, t0 + T.predictHold - 0.2]
        t1 = audioStart + speech + T.air
      }

      // ---- frames → events
      const shown = []
      if (fr) {
        const [from, to] = fr
        if (!(Number.isInteger(from) && Number.isInteger(to)) || from > to) fail(`beat ${id}: frames must be [from, to] integers with from ≤ to, got [${fr}]`)
        else if (from < 0 || to >= nFrames) fail(`beat ${id}: frames [${fr}] outside the trace (${track}: 0..${nFrames - 1})`)
        else if (from < lastFrame[track]) fail(`beat ${id}: frames go backwards (${track}: frame ${lastFrame[track]} already shown, this beat starts at ${from})`)
        else {
          for (const name of Object.keys(beat.cues || {})) {
            const m = /^f(\d+)$/.exec(name)
            if (m && (+m[1] < from || +m[1] > to)) fail(`beat ${id}: cue ${name} is outside the beat's frames [${from}, ${to}]`)
          }
          let prevT = -Infinity
          for (let n = from; n <= to; n++) {
            // The first frame a track ever shows is on screen from the beat's start (nothing to move from).
            let at = n === from && lastFrame[track] < 0 ? t0 : cues[`f${n}`]
            if (at === undefined) {
              if (n === from) at = t0 // the first frame of a beat is on screen as the beat starts
              else { fail(`beat ${id}: frame ${n} is shown but has no cue f${n}`); continue }
            }
            if (at < prevT) fail(`beat ${id}: cue f${n} is spoken before the cue of frame ${n - 1}`)
            prevT = at
            if (n !== lastFrame[track]) frameEvents[track].push({ t: r3(at), frame: n })
            shown.push(n)
            lastFrame[track] = n
          }
        }
        if (beat.predict && Number.isInteger(pr.frame) && (pr.frame < 0 || pr.frame >= nFrames)) fail(`beat ${id}: predict frame ${pr.frame} outside the trace`)
      }

      if (pr && predictCard) {
        const all = trace.predicts || []
        const withTag = all.filter((q) => q.tag === pr.tag)
        if (!pr.tag || withTag.length === 0) fail(`beat ${id}: predict tag "${pr.tag}" is not one of the trace's predict tags (${[...new Set(all.map((q) => q.tag))].join(', ') || 'none'})`)
        else {
          const q = withTag.find((x) => x.frame === pr.frame) || trace.frames[pr.frame]?.predict || withTag[0]
          if (!withTag.some((x) => x.frame === pr.frame)) warnings.push(`beat ${id}: frame ${pr.frame} has no "${pr.tag}" predict in the trace; the card uses the nearest prompt`)
          predicts.push({ t0: r3(predictCard[0]), t1: r3(predictCard[1]), track, frame: pr.frame, tag: pr.tag, prompt: q.prompt, options: q.options || [] })
        }
      }

      // ---- cue conventions: r_<anchor> writes that rule into the rail; `cost` shows the cost bar
      const reveal = {}
      for (const [name, ct] of Object.entries(cues)) {
        if (!name.startsWith('r_')) continue
        const a = name.slice(2)
        if (!trace.anchors || !(a in trace.anchors)) fail(`beat ${id}: cue ${name} names no rule (anchors: ${Object.keys(trace.anchors || {}).join(', ')})`)
        else reveal[a] = r3(ct)
      }
      if (Object.keys(reveal).length) railReveals.push({ t0: r3(t0), t1: r3(t1), track, at: reveal })
      if (cues.cost !== undefined && !beat.cost) {
        const c = opts.cost || sb.cost
        if (!c) warnings.push(`beat ${id}: cue "cost" but no cost known (set storyboard.cost or the lesson template)`)
        else costs.push({ t0: r3(cues.cost), t1: r3(t1), time: c.time, space: c.space, ...(layout === 'page' ? { page: true } : {}) })
      }

      // ---- notes, cost, page
      for (const n of layout === 'page' ? [] : beat.notes || []) {
        if (n.size !== undefined) for (const p of checkType({ note: n.size }, `beat ${id} note`)) fail(`font size too small: ${p}`)
        if (!n.target || !n.text) { fail(`beat ${id}: a note needs target and text`); continue }
        let nt = t0 + 0.3
        if (n.cue) { if (cues[n.cue] === undefined) fail(`beat ${id}: note cue "${n.cue}" is not one of the beat's cues`); else nt = cues[n.cue] }
        notes.push({ t0: r3(nt), t1: r3(t1), track, target: n.target, text: n.text, side: n.side, tone: n.tone, dx: n.dx, dy: n.dy, size: n.size })
      }
      if (beat.cost) {
        const c = beat.cost === true ? opts.cost || sb.cost : beat.cost
        if (!c || (!c.time && !c.space)) fail(`beat ${id}: cost needs {time, space} (or storyboard.cost)`)
        else costs.push({ t0: r3(c.cue && cues[c.cue] !== undefined ? cues[c.cue] : t0 + 0.3), t1: r3(t1), time: c.time, space: c.space, ...(layout === 'page' ? { page: true } : {}) })
      }
      let still = null
      if (beat.still) {
        if (layout !== 'page') fail(`beat ${id}: still is for page-layout beats (a stage beat shows its frames)`)
        const r = resolveSource(beat.still, traces, opts.lesson, mainTrack)
        if (!r.ok) fail(`beat ${id}: still ${r.why}`)
        else if (!r.value || typeof r.value.kind !== 'string') fail(`beat ${id}: still "${beat.still}" is not a scene`)
        else {
          // Callouts: lesson.shape.callouts when the still is the shape scene, else beat.notes. Each writes on at the
          // cue named like its target (window, right for ptr:right, …) or spread across the beat.
          const shape = beat.still === 'lesson:shape.scene' ? opts.lesson?.shape?.callouts || [] : []
          const list = [...shape, ...(beat.notes || [])]
          const callouts = list.map((c, j) => {
            const named = c.cue ?? (cues[c.target] !== undefined ? c.target : c.target.split(':').pop())
            const at = cues[named] ?? audioStart + 0.6 + (j / Math.max(1, list.length)) * Math.max(0, speech - 1)
            return { target: c.target, text: c.text, side: c.side, tone: c.tone, dx: c.dx, dy: c.dy, t: r3(at) }
          })
          still = { scene: r.value, callouts }
        }
      }
      if (layout === 'page' && (beat.page || still)) pageSegs.push({ t0, t1, page: beat.page || {}, still, beat: id })

      // ---- audio + transcript
      if (au && au.src) audio.push({ id: `vo-${id}`, src: au.src, start: r3(audioStart), duration: r3(speech) })
      const sentences = narr.split(/(?<=[.!?])\s+/).filter((s) => s.trim())
      let wi = 0
      for (const s of sentences) {
        const st = words && words.length ? audioStart + (words[Math.min(wi, words.length - 1)]?.start ?? 0) : audioStart + (wc ? (wi / wc) * speech : 0)
        transcript.push({ t: r2(st), chapter: Math.max(0, chapters.length - 1), text: s.trim() })
        wi += tokens(s).length
      }

      beatsOut.push({ id, scene: scene.id, layout, t0: r3(t0), t1: r3(t1), speech: r3(speech), estimated: beatEstimated, words: wc, frames: shown })
      t = t1
    }

    if (layout === 'stage') {
      const tracks = new Set((scene.beats || []).map((b) => b.track || scene.track || mainTrack))
      if (tracks.size > 1) fail(`scene ${scene.id}: one stage scene shows one track (got ${[...tracks].join(', ')}); split it into scenes`)
      segments.push({ type: 'stage', t0: r3(sceneT0), t1: r3(t), track: [...tracks][0] || mainTrack, chapter: chapterTitle, scene: scene.id })
    } else {
      const segs = [...pageSegs]
      if (!segs.length || segs[0].t0 > sceneT0 + 1e-6) segs.unshift({ t0: sceneT0, t1: segs.length ? segs[0].t0 : t, page: scene.page || { title: scene.chapter || scene.title || '' } })
      // A scene-level page whose later beats have none keeps showing the last one.
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i]
        const end = i + 1 < segs.length ? segs[i + 1].t0 : t
        const lines = (s.page.lines || []).map((ln, j, arr) => {
          const l = typeof ln === 'string' ? { text: ln } : { ...ln }
          let at = s.t0 + 0.6 + (j / Math.max(1, arr.length)) * Math.max(0, end - s.t0 - 1.5)
          if (l.cue) { if (sceneCues[l.cue] === undefined) fail(`scene ${scene.id}: page line cue "${l.cue}" is not a cue in this scene`); else at = sceneCues[l.cue] }
          return { text: l.text, hand: !!l.hand, ...(l.heading ? { heading: true } : {}), ...(l.divider ? { divider: true } : {}), t: r3(at) }
        })
        const title = s.page.title ?? (s.still ? '' : scene.chapter ?? scene.title)
        segments.push({ type: 'page', t0: r3(s.t0), t1: r3(end), page: { eyebrow: s.page.eyebrow ?? (s.still ? scene.chapter ?? scene.title : undefined), title, hero: !!s.page.hero, lines }, still: s.still || null, scene: scene.id })
      }
    }
  }

  const endT0 = t
  const duration = r2(endT0 + T.end)
  segments.push({ type: 'end', t0: r3(endT0), t1: duration })

  // ---- invariants the site relies on
  const sync = (frameEvents[mainTrack] || []).map((e) => ({ t: r2(e.t), frame: e.frame }))
  for (let i = 1; i < sync.length; i++) {
    if (!(sync[i].t > sync[i - 1].t)) fail(`sync is not strictly increasing at frame ${sync[i].frame} (t ${sync[i].t} ≤ ${sync[i - 1].t}); two frames share one cue time`)
    if (sync[i].frame < sync[i - 1].frame) fail(`sync goes backwards at frame ${sync[i].frame}`)
  }
  for (const c of chapters) if (!(c.t < duration)) fail(`chapter "${c.title}" starts at ${c.t}, not before the end (${duration})`)

  if (errs.length) {
    const e = new FilmError(`storyboard ${sb.id || '?'} has ${errs.length} problem${errs.length > 1 ? 's' : ''}:\n  - ${errs.join('\n  - ')}`)
    e.problems = errs
    throw e
  }

  const traceSlim = Object.fromEntries(trackIds.map((k) => {
    const tr = traces[k]
    return [k, { tracer: tr.tracer, anchors: tr.anchors, vars: tr.vars, frames: tr.frames.map((f) => ({ scene: f.scene, vars: f.vars, at: f.at })) }]
  }))

  const plan = {
    id: sb.id,
    kind: sb.kind,
    title: sb.title,
    eyebrow: opts.eyebrow || '',
    glyph: opts.glyph || null,
    density: sb.density || 'comfortable',
    duration,
    timing: T,
    tracks: traceSlim,
    segments,
    frameEvents,
    predicts,
    notes,
    costs,
    railReveals,
    audio,
  }
  const manifest = {
    id: sb.id,
    kind: sb.kind,
    lesson: sb.lesson,
    ...(typeof sb.track === 'string' ? { track: sb.track } : sb.kind === 'lesson' && trackIds.length > 1 ? { track: mainTrack } : {}),
    duration,
    voice: sb.voice,
    chapters,
    sync,
    predicts: predicts.filter((p) => p.track === mainTrack).map((p) => ({ t: r2(p.t0), frame: p.frame, tag: p.tag })),
    transcript,
    estimated,
  }
  return { plan, manifest, summary: { beats: beatsOut, chapters, duration, estimated }, warnings }
}
