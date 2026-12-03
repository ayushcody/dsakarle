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
 *   - rule cues `r_<anchor>` name a real anchor and say its rule (see RULE CUES below)
 *   - every number in a beat's narration or on_screen text (digits or number words) comes from
 *     that beat's frames, a declared `still`, or the beat's `numbers_ok` allowlist (see NUMBERS)
 *   - estimated duration per beat at 155 wpm, +0.5 s air, +5 s for a predict hold; total within
 *     the format's range: a short 60–120 s (120–150 s is only a warning when the storyboard
 *     gives a top-level `"long_reason": "..."`; over 150 s always fails), a lesson 180–300 s
 * Exit code 1 on any error. Warnings do not fail.
 *
 * NUMBERS
 *   Pool. A beat's pool holds every number visible in its frames, for every scene kind
 *   (lib/engine/types.ts): array cells + indices + length, window bounds/size, addresses
 *   (base + i × size), pointers, marks; linked-list / tree node values; graph labels, edge
 *   weights, badges; stack items, incoming value, depth; grid rows (+ row/col indices, labels);
 *   call-tree call labels/results and stack depth; hash-map keys, values, bucket indices and
 *   the hashing line; composite parts (recursively); annotations; plus each frame's vars, gauge,
 *   say, predict, the trace result, and the beat's own frame indices (a fast-forward counter
 *   "step 9 → 14" is allowed without numbers_ok). Ids (node ids, link endpoints, pointer names)
 *   are never harvested. A `still` scene is harvested the same way.
 *   Allowlist. `numbers_ok` entries are a string (a stated reason, reported as unverified) or
 *   { "why": "...", "from": "<source>:<path>" }, which the checker resolves and verifies.
 *   Sources: `trace` (or a track id) for a trace, `lesson` for lesson.json, `content` for
 *   content/topics/<lesson>.json (has fields lesson.json lacks, e.g. resources). Paths are
 *   dot-separated; `length` gives an array's or string's length or an object's key count; a
 *   number segment indexes an array or string.
 *   Signs. "negative 3", "-3" and "−3" are the value -3 and must match -3. "minus 3" may be
 *   unary or binary ("i minus 3"), so it matches 3 or -3. A hyphen between two alphanumerics
 *   ("0-1", "distance-1", "height-0") is a separator, not a sign. " - 1" (spaced) is binary.
 *   Digit groups "1,000" are thousands only outside a list ("[100,200]" is two numbers).
 *   The word "one". Number words are counted, but a standalone "one" used as a pronoun or in an
 *   idiom is not: after a determiner/adjective ("the one", "this one", "the next one", "each
 *   one", "no one", "the left one" …, see ONE_PRONOUN_PREV), or before an idiom word ("one at a
 *   time", "one by one", "one pass", "one step", "one more", "one of", "one side", "one end",
 *   "one another", "one way" …, see ONE_IDIOM_NEXT). "one-way" style hyphen compounds are never
 *   numbers. Everything else ("index one", "plus one", "is one", "one cell") is checked. Also
 *   skipped: the technique names "two pointers", "two sum", "three sum".
 *
 * RULE CUES
 *   A cue `r_<anchor>` must say the anchor's rule text. Narration is spoken, so both the cue and
 *   the anchor are reduced to a SPOKEN canonical form: `=`/`==` → equals (cue may say "is",
 *   "becomes", "gets", "equal to"), `+=` → "plus equals"/"add", `+` plus, `-`/`−` minus, `×`/`*`
 *   times, `÷`/`/` "divided by"/"over", `%` "mod"/"modulo", `≤` "at most"/"less than or equal
 *   to", `≥` "at least", `<` "less than", `>` "greater than", `∞` infinity, `x[i]` "x of i"
 *   (nested ok), `a.b` "a's b"/"a dot b"/"a b", camelCase/snake_case split into words,
 *   parentheses and punctuation dropped, number words ↔ digits, and the fillers the/a/an/of/and
 *   ignored. The cue passes if it equals the anchor (the old literal-stripped compare), or its
 *   spoken words are a contiguous run of the anchor's spoken words that is ≥ 3 words long (or the
 *   whole anchor when shorter). A storyboard may add `"rule_spoken": { "<anchor>": "spoken text" }`
 *   to give the spoken reading of an anchor; the cue may then match that text the same way.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const WPM = 155
const AIR_S = 0.5
const PREDICT_HOLD_S = 5
const FORMAT = {
  short: { beats: [4, 7], seconds: [60, 120], longMax: 150, predicts: [1, 2] },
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
const repoDir = path.join(kitDir, '..', '..')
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
let content
const loadContent = () => {
  if (content === undefined) {
    const p = path.join(repoDir, 'content', 'topics', `${sb.lesson || ''}.json`)
    content = fs.existsSync(p) ? readJson(p) : null
  }
  return content
}
const lessonTrackFor = (trace) => lesson?.stage?.tracks?.find((t) => t.tracer === trace?.tracer)

// ---------------------------------------------------------------------------- numbers
const UNITS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
}
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }
const isNumWord = (w) => w in UNITS || w in TENS || w === 'hundred' || w === 'thousand'

/** Words before "one" that make it a pronoun ("the next one", "this one", "no one"). */
const ONE_PRONOUN_PREV = new Set(
  ('the this that each every no any which other another new next last first only same right wrong left ' +
    'middle lone smaller bigger larger biggest smallest little old older newer earlier later current ' +
    'previous front back top bottom single second third final better best worse cheaper cheapest ' +
    'shorter longer shortest longest taller closest nearest farthest extra empty full deeper inner outer ' +
    'given real good bad big small tricky such either neither red blue green dark light visited unvisited')
    .split(' '),
)
/** Words after "one" that make it an idiom ("one at a time", "one pass", "one of them"). */
const ONE_IDIOM_NEXT = new Set(
  ('at by pass step more of side end another thing way move go shot place sweep loop line glance ' +
    'direction after big long single quick clean simple tiny small straight short fell whole')
    .split(' '),
)
const NUM_IDIOMS = [['two', 'pointers'], ['two', 'pointer'], ['two', 'sum'], ['three', 'sum']]

/**
 * Tokenize a text into word / number / symbol tokens with positions. Digit tokens carry
 * `neg` when a sign is attached ("-1", "−1", but not "0-1" or "distance-1").
 */
function tokenize(text) {
  const src = String(text).toLowerCase().replace(/[’‘]/g, "'")
  const re = /\d+(?:\.\d+)?|[a-z]+(?:'[a-z]+)?(?:-[a-z]+)*|[^\sa-z0-9]/g
  const toks = []
  let m
  while ((m = re.exec(src))) toks.push({ t: m[0], at: m.index, end: m.index + m[0].length })
  // merge thousands groups "1,000" (not inside a list such as "[100,200]" or "1,2,3")
  const out = []
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i]
    if (/^\d{1,3}$/.test(tk.t)) {
      const before = src[tk.at - 1]
      let j = i
      let val = tk.t
      while (
        toks[j + 1]?.t === ',' && toks[j + 1].at === toks[j].end &&
        /^\d{3}$/.test(toks[j + 2]?.t || '') && toks[j + 2].at === toks[j + 1].end
      ) {
        val += toks[j + 2].t
        j += 2
      }
      const after = src.slice(toks[j].end, toks[j].end + 2)
      if (j > i && before !== '[' && before !== ',' && !/^,\d/.test(after)) {
        out.push({ t: val, at: tk.at, end: toks[j].end })
        i = j
        continue
      }
    }
    out.push(tk)
  }
  for (const tk of out) {
    if (!/^\d/.test(tk.t)) continue
    const c = src[tk.at - 1]
    if (c === '-' || c === '−') {
      const cc = src[tk.at - 2]
      if (cc === undefined || !/[a-z0-9]/.test(cc)) tk.neg = true
    }
  }
  return out
}

/**
 * Every number mentioned in a text: [{ n: "3", alts: ["3"] }], canonical strings ("3000", "-2",
 * "12.75"). `alts` lists every value the mention may stand for ("minus 3" → 3 or -3).
 * strict: apply the pronoun/idiom rules for "one" (narration and on_screen). Pools use loose.
 */
function numbersIn(text, strict = false) {
  const out = []
  if (text === null || text === undefined || text === '') return out
  const toks = tokenize(text)
  const words = toks.map((t) => t.t)
  const signAt = (i) => {
    // sign word just before token i (skipping nothing)
    const w = words[i - 1]
    if (w === 'negative') return 'neg'
    if (w === 'minus') return 'either'
    return null
  }
  const push = (val, sign) => {
    const s = String(val)
    const neg = String(-val)
    if (sign === 'neg') out.push({ n: neg, alts: [neg] })
    else if (sign === 'either' && val !== 0) out.push({ n: neg, alts: [s, neg] })
    else out.push({ n: s, alts: [s] })
  }
  let i = 0
  while (i < toks.length) {
    const tk = toks[i]
    if (/^\d/.test(tk.t)) {
      const v = Number(tk.t)
      push(tk.neg ? -v : v, tk.neg ? null : signAt(i))
      i++
      continue
    }
    const isRunTok = (t) => /^[a-z]/.test(t) && t.split('-').every(isNumWord)
    if (!isRunTok(tk.t)) {
      i++
      continue
    }
    let j = i
    let total = 0
    let current = 0
    while (j < toks.length && isRunTok(toks[j].t)) {
      for (const w of toks[j].t.split('-')) {
        if (w in UNITS) current += UNITS[w]
        else if (w in TENS) current += TENS[w]
        else if (w === 'hundred') current = (current || 1) * 100
        else if (w === 'thousand') {
          total += (current || 1) * 1000
          current = 0
        }
      }
      j++
    }
    const single = j === i + 1 ? tk.t : null
    let skip = false
    if (strict && single && NUM_IDIOMS.some(([a, b]) => a === single && words[i + 1] === b)) skip = true
    if (strict && single === 'one' && !signAt(i)) {
      const prev = words[i - 1]
      const next = words[i + 1]
      if (ONE_PRONOUN_PREV.has(prev)) skip = true
      if (ONE_IDIOM_NEXT.has(next)) skip = true
      if (prev === 'by' && words[i - 2] === 'one') skip = true // "one by one"
    }
    if (!skip) push(total + current, signAt(i))
    else out.push({ n: String(total + current), alts: [String(total + current)], idiom: true })
    i = j
  }
  return out
}

const SCENE_KINDS = new Set(['array', 'linked-list', 'hash-map', 'stack', 'tree', 'graph', 'grid', 'call-tree', 'composite'])
/** Keys that hold ids, roles or layout, never displayed numbers. */
const SKIP_KEYS = new Set([
  'kind', 'layout', 'role', 'directed', 'status', 'terminal', 'id', 'parent', 'target', 'floating',
  'at', 'links', 'edgeMarks', 'name', 'children', 'direction', 'root',
])
/** Arrays whose element indices are visible (cell index, row/col number, bucket number…). */
const INDEXED = new Set(['cells', 'items', 'rows', 'buckets'])
/** Arrays whose size is visible (node count, number of calls) but whose indices are not. */
const COUNTED = new Set(['nodes', 'calls'])

/** Numbers a value contributes to the pool (numbers, strings' digits, arrays, objects). */
/** inScene: inside a scene, skip id/role/layout keys (SKIP_KEYS) of nested objects. */
function harvest(v, pool, inScene = false) {
  if (v === null || v === undefined || typeof v === 'boolean') return
  if (typeof v === 'number') pool.add(String(v))
  else if (typeof v === 'string') numbersIn(v).forEach((x) => x.alts.forEach((a) => pool.add(a))) // loose: idioms count here
  else if (Array.isArray(v)) {
    pool.add(String(v.length))
    v.forEach((x) => harvest(x, pool, inScene))
  } else if (typeof v === 'object') {
    if (SCENE_KINDS.has(v.kind)) scenePool(v, pool)
    else for (const [k, x] of Object.entries(v)) if (!(inScene && SKIP_KEYS.has(k))) harvest(x, pool, inScene)
  }
}

/** Every number a scene of any kind shows (see NUMBERS in the header). */
function scenePool(scene, pool) {
  if (!scene || typeof scene !== 'object') return
  if (Array.isArray(scene)) return harvest(scene, pool)
  if (scene.kind === 'composite') {
    for (const part of scene.parts || []) {
      harvest(part?.title, pool)
      scenePool(part?.scene, pool)
    }
    return
  }
  const addIdx = (arr) => {
    if (!Array.isArray(arr)) return
    arr.forEach((_, i) => pool.add(String(i)))
    pool.add(String(arr.length))
  }
  for (const key of INDEXED) addIdx(scene[key])
  for (const key of COUNTED) if (Array.isArray(scene[key])) pool.add(String(scene[key].length))
  if (Array.isArray(scene.rows)) scene.rows.forEach((r) => addIdx(r))
  if (Array.isArray(scene.buckets)) scene.buckets.forEach((b) => addIdx(b))
  if (scene.kind === 'array' || scene.cells) {
    const cells = scene.cells || []
    if (scene.window) {
      pool.add(String(scene.window.start))
      pool.add(String(scene.window.end))
      pool.add(String(scene.window.end - scene.window.start + 1))
    }
    if (scene.addresses && Number.isFinite(scene.addresses.base) && Number.isFinite(scene.addresses.size)) {
      const n = Math.max(cells.length, scene.capacity || 0)
      for (let i = 0; i <= n; i++) pool.add(String(scene.addresses.base + i * scene.addresses.size))
    }
  }
  if (Array.isArray(scene.stack)) pool.add(String(scene.stack.length)) // call-tree depth (ids skipped)
  if (scene.kind === 'graph') {
    for (const e of scene.edges || []) harvest(e?.weight, pool)
    pool.add(String((scene.edges || []).length))
  }
  for (const [key, val] of Object.entries(scene)) {
    if (SKIP_KEYS.has(key) || key === 'stack' || key === 'edges') continue
    if (key === 'marks' || key === 'pointers') {
      // index / bucket / slot / r / c only — ids and names are skipped by SKIP_KEYS
      for (const m of val || []) if (m && typeof m === 'object') for (const [k, x] of Object.entries(m)) if (!SKIP_KEYS.has(k)) harvest(x, pool, true)
      continue
    }
    harvest(val, pool, true)
  }
}

function framePool(trace, from, to) {
  const pool = new Set()
  for (let i = from; i <= to; i++) {
    pool.add(String(i)) // frame indices: a fast-forward counter "step 9 → 14"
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
  else if (src === 'content') root = loadContent()
  else if (src === 'trace') root = traces[mainTrack]
  else root = traces[src]
  if (!root) return { ok: false, why: `unknown source "${src}"` }
  let cur = root
  for (const seg of p.split('.').filter(Boolean)) {
    if (typeof cur === 'string') {
      if (seg === 'length') cur = cur.length
      else if (/^\d+$/.test(seg) && Number(seg) < cur.length) cur = cur[Number(seg)]
      else return { ok: false, why: `path "${p}" not found in ${src}` }
    } else if (cur && typeof cur === 'object') {
      if (Object.prototype.hasOwnProperty.call(cur, seg)) cur = cur[seg]
      else if (seg === 'length') cur = Array.isArray(cur) ? cur.length : Object.keys(cur).length
      else return { ok: false, why: `path "${p}" not found in ${src}` }
    } else return { ok: false, why: `path "${p}" not found in ${src}` }
  }
  return { ok: true, value: cur }
}

/** A numbers_ok key as canonical value strings ("-1", "negative one" → ["-1"]). */
function canonKey(num) {
  const n = Number(num)
  if (String(num).trim() !== '' && Number.isFinite(n)) return [String(n)]
  const found = numbersIn(num)
  return found.length ? found[0].alts : [String(num)]
}

// ---------------------------------------------------------------------------- rules text
/** Old literal-stripped form (kept for back-compat). */
const ruleNorm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/(\w+)\[(\w+)\]/g, '$1 of $2')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const WORD_DIGITS = { ...UNITS, ...TENS }
const RULE_PHRASES = [
  [/\bless than or equal to\b/g, ' le '],
  [/\bgreater than or equal to\b/g, ' ge '],
  [/\b(?:at most|no more than)\b/g, ' le '],
  [/\b(?:at least|no less than)\b/g, ' ge '],
  [/\b(?:less|smaller|fewer|lower) than\b/g, ' lt '],
  [/\b(?:greater|bigger|larger|more|higher) than\b/g, ' gt '],
  [/\b(?:is not equal to|not equal to|does not equal|not equals?)\b/g, ' ne '],
  [/\bdivided by\b/g, ' over '],
  [/\bmultiplied by\b/g, ' times '],
  [/\bmodulo\b/g, ' mod '],
  [/\binfinite\b/g, ' infinity '],
  [/\bnegative\b/g, ' minus '],
  [/\b(?:is equal to|equal to|equals|equal|becomes|gets|is)\b/g, ' eq '],
  [/\bplus eq\b/g, ' add '],
  [/\bincrement\b/g, ' add '],
]
const RULE_FILLERS = new Set(['the', 'a', 'an', 'of', 'and', 'dot'])

/** Spoken canonical words of a rule or cue (see RULE CUES in the header). */
function spokenWords(s) {
  let t = String(s)
    .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase
    .toLowerCase()
    .replace(/[’‘]/g, "'")
  t = t
    .replace(/\+=/g, ' add ')
    .replace(/[-−]=/g, ' minus eq ')
    .replace(/\*=/g, ' times eq ')
    .replace(/==+/g, ' eq ')
    .replace(/!=|≠/g, ' ne ')
    .replace(/<=|≤/g, ' le ')
    .replace(/>=|≥/g, ' ge ')
    .replace(/→|->|⇒/g, ' to ')
    .replace(/←|<-/g, ' from ')
    .replace(/=/g, ' eq ')
    .replace(/</g, ' lt ')
    .replace(/>/g, ' gt ')
    .replace(/&&/g, ' and ')
    .replace(/\|\|/g, ' or ')
    .replace(/[×*]/g, ' times ')
    .replace(/[÷/]/g, ' over ')
    .replace(/%/g, ' mod ')
    .replace(/∞/g, ' infinity ')
    .replace(/\+/g, ' plus ')
    .replace(/−/g, ' minus ')
    .replace(/([a-z])-(?=[a-z])/g, '$1 ') // hyphenated words: min-heap
    .replace(/-/g, ' minus ')
    .replace(/([a-z0-9_)\]])\[/g, '$1 of ') // x[i] → x of i (nested too)
    .replace(/'s\b/g, '')
    .replace(/_/g, ' ')
    .replace(/[^a-z0-9 ]+/g, ' ')
  t = ' ' + t.replace(/\s+/g, ' ').trim() + ' '
  t = t.replace(/ ([a-z]+)(?= )/g, (all, w) => (w in WORD_DIGITS ? ` ${WORD_DIGITS[w]}` : all))
  for (const [re, rep] of RULE_PHRASES) t = t.replace(re, rep).replace(/\s+/g, ' ')
  return t.split(/\s+/).filter((w) => w && !RULE_FILLERS.has(w))
}

/** Does cue phrase `cue` say rule text `rule`? */
function saysRule(cue, rule) {
  if (ruleNorm(cue) === ruleNorm(rule)) return true
  const c = spokenWords(cue)
  const a = spokenWords(rule)
  if (!c.length) return false
  if (c.join(' ') === a.join(' ')) return true
  if (c.length < 3) return false
  for (let i = 0; i + c.length <= a.length; i++) {
    if (c.every((w, k) => a[i + k] === w)) return true
  }
  return false
}

// ---------------------------------------------------------------------------- walk beats
const lastShown = {} // track -> last frame index shown
const shown = {} // track -> Set
const rows = []
const chapters = []
let predictCount = 0
let mainPredicts = 0
let unverifiedAllow = 0
let ruleSpokenUsed = 0
let beatCount = 0
let total = 0
const ruleSpoken = sb.rule_spoken && typeof sb.rule_spoken === 'object' ? sb.rule_spoken : {}

for (const scene of sb.scenes || []) {
  if (scene.chapter !== undefined && scene.chapter !== null) {
    if (typeof scene.chapter !== 'string') err(`scene ${scene.id}`, 'chapter must be a string')
    else if (scene.chapter.trim().split(/\s+/).length > 5) err(`scene ${scene.id}`, `chapter title "${scene.chapter}" is over 5 words`)
    chapters.push({ title: String(scene.chapter), startBeat: scene.beats?.[0]?.id, frames: [] })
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
    const text = typeof beat.narration === 'string' ? beat.narration : ''
    const words = text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length
    if (words < 40 || words > 150) err(where, `${words} words (needs 40–150)`)
    const cues = beat.cues || {}
    for (const [name, phrase] of Object.entries(cues)) {
      if (typeof phrase !== 'string' || !phrase) err(where, `cue ${name} must be a non-empty string`)
      else if (!text.includes(phrase)) err(where, `cue ${name} phrase "${phrase}" is not in the narration verbatim`)
    }

    // frames
    const track = beat.track || mainTrack
    const trace = traces[track]
    let pool = new Set()
    let frameLabel = '—'
    if (beat.frames !== undefined) {
      if (!trace) err(where, `track "${track}" has no trace`)
      else if (!Array.isArray(beat.frames) || beat.frames.length !== 2) err(where, `frames must be [from, to]`)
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
            if (typeof phrase !== 'string' || !text.includes(phrase)) continue // reported above
            const pos = text.indexOf(phrase, lastPos + 1)
            if (pos === -1) err(where, `cue f${i} "${phrase}" comes before the previous frame's cue`)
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
      if (!m || typeof phrase !== 'string') continue
      const anchors = (trace || traces[mainTrack])?.anchors || {}
      if (!(m[1] in anchors)) err(where, `rule cue ${name}: no anchor "${m[1]}" in ${track}`)
      else if (!saysRule(phrase, anchors[m[1]])) {
        const alt = ruleSpoken[m[1]]
        if (typeof alt === 'string' && saysRule(phrase, alt)) ruleSpokenUsed++
        else {
          err(
            where,
            `rule cue ${name} "${phrase}" does not say the rule "${anchors[m[1]]}" (spoken: "${spokenWords(anchors[m[1]]).join(' ')}"` +
              `${typeof alt === 'string' ? `; rule_spoken: "${alt}"` : ''})`,
          )
        }
      }
    }

    // predict
    if (beat.predict) {
      predictCount++
      if (track === mainTrack) mainPredicts++
      const { frame, tag } = beat.predict
      const [from, to] = Array.isArray(beat.frames) ? beat.frames : [NaN, NaN]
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
      if (f?.predict) harvest(f.predict, pool)
    }

    // still (a non-trace picture, e.g. lesson:shape.scene)
    if (beat.still) {
      const r = resolveSource(beat.still)
      if (!r.ok) err(where, `still: ${r.why}`)
      else harvest(r.value, pool)
    }

    // numbers
    const allow = beat.numbers_ok || {}
    const allowed = new Set()
    for (const [num, entry] of Object.entries(allow)) {
      const canon = canonKey(num)
      if (typeof entry === 'string') {
        unverifiedAllow++
        canon.forEach((c) => allowed.add(c))
        continue
      }
      const r = resolveSource(entry?.from)
      if (!r.ok) {
        err(where, `numbers_ok ${num}: ${r.why}`)
        continue
      }
      const s = new Set()
      harvest(r.value, s)
      const hit = canon.filter((c) => s.has(c))
      if (!hit.length) err(where, `numbers_ok ${num}: ${entry.from} does not contain ${num} (got ${String(JSON.stringify(r.value)).slice(0, 80)})`)
      else hit.forEach((c) => allowed.add(c))
    }
    const used = new Set()
    for (const field of ['narration', 'on_screen']) {
      for (const x of numbersIn(beat[field], true)) {
        x.alts.forEach((a) => used.add(a))
        if (x.idiom) continue // "the next one", "two pointers": not a value
        if (!x.alts.some((a) => pool.has(a) || allowed.has(a))) {
          const shownAs = x.alts.length > 1 ? x.alts.join(' or ') : x.n
          err(where, `number ${shownAs} in ${field} is not in this beat's frames${beat.still ? ' or still' : ''} and not in numbers_ok`)
        }
      }
    }
    for (const num of Object.keys(allow)) {
      if (!canonKey(num).some((c) => used.has(c))) warn(where, `numbers_ok ${num} is never said or shown`)
    }

    const secs = (words / WPM) * 60 + AIR_S + (beat.predict ? PREDICT_HOLD_S : 0)
    total += secs
    rows.push({
      beat: String(beat.id),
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
  const [lo, hi] = fmt.seconds
  const est = `estimated ${total.toFixed(1)} s`
  if (total < lo) err('film', `${est} (a ${sb.kind} needs ${lo}–${hi} s)`)
  else if (total > hi) {
    const hasReason = typeof sb.long_reason === 'string' && sb.long_reason.trim() !== ''
    if (fmt.longMax && total <= fmt.longMax && hasReason) warn('film', `${est}, over ${hi} s (long_reason: ${sb.long_reason.trim()})`)
    else if (fmt.longMax && total <= fmt.longMax) err('film', `${est} (a ${sb.kind} needs ${lo}–${hi} s, or up to ${fmt.longMax} s with a "long_reason")`)
    else err('film', `${est} (a ${sb.kind} needs ${lo}–${hi} s${fmt.longMax ? `, ${fmt.longMax} s at most with a "long_reason"` : ''})`)
  }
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
  console.log(JSON.stringify({ id: sb.id, kind: sb.kind, total, chapters: chapterOut, rows, errors, warnings }, null, 2))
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
  if (ruleSpokenUsed) console.log(`rule cues matched through rule_spoken (author-supplied reading): ${ruleSpokenUsed}`)
  for (const w of warnings) console.log(`WARN  ${w}`)
  for (const e of errors) console.log(`ERROR ${e}`)
  console.log(errors.length ? `\nFAIL (${errors.length} error(s))` : '\nPASS')
}
process.exit(errors.length ? 1 : 0)
