#!/usr/bin/env node
/**
 * check-selftest.mjs — small inline fixtures for check-storyboard.mjs.
 *
 *   node films/_kit/scripts/check-selftest.mjs
 *
 * Each case writes a tiny film (storyboard + trace, optional lesson.json) to a temp dir, runs the
 * checker with --json and asserts which errors/warnings appear. Exit 1 on any failed assertion.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const kitDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const checker = path.join(kitDir, 'check-storyboard.mjs')
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-selftest-'))

const FILL = 'and the picture keeps moving while we watch it closely together here'.split(' ')
/** Pad narration to `n` words with number-free filler. */
const pad = (s, n = 42) => {
  const w = s.split(/\s+/).filter(Boolean)
  let i = 0
  while (w.length < n) w.push(FILL[i++ % FILL.length])
  return w.join(' ') + '.'
}
const frame = (scene, extra = {}) => ({ scene, vars: {}, say: '', at: 'init', ...extra })
const graph3 = { kind: 'graph', directed: false, nodes: ['A', 'B', 'C'].map((l, i) => ({ id: `g${i}`, label: l, at: { col: i, row: 0 } })), edges: [] }

let n = 0
/** Build a film. beats: [{ narration, frames?, on_screen?, cues?, ... }]; each beat shows one frame by default. */
function film({ frames, beats, sb = {}, lesson, anchors = {} }) {
  const dir = path.join(tmpRoot, `f${n++}`)
  fs.mkdirSync(path.join(dir, 'data'), { recursive: true })
  const trace = { tracer: 'selftest/x', anchors: { init: 'Start', ...anchors }, frames, predicts: [], result: null }
  fs.writeFileSync(path.join(dir, 'data', 'trace.json'), JSON.stringify(trace))
  if (lesson) fs.writeFileSync(path.join(dir, 'data', 'lesson.json'), JSON.stringify(lesson))
  const bs = beats.map((b, i) => {
    const narration = b.raw ? b.narration : pad(b.narration, b.words)
    const fr = b.frames === null ? undefined : b.frames || [i, i]
    const cues = { ...(b.cues || {}) }
    if (fr) for (let k = fr[0]; k <= fr[1]; k++) if (!cues[`f${k}`]) cues[`f${k}`] = narration.split(' ').slice(0, 2).join(' ')
    const { raw, words, ...rest } = b
    return { id: `b${i}`, speaker: 'narrator', on_screen: '', ...rest, narration, cues, ...(fr ? { frames: fr } : {}) }
  })
  const storyboard = {
    id: 'selftest', kind: 'short', title: 'T', lesson: sb.lesson || 'selftest-none', voice: 'Charon', trace: 'data/trace.json',
    scenes: [{ id: 's1', chapter: 'One', layout: 'stage', beats: bs }],
    ...sb,
  }
  fs.writeFileSync(path.join(dir, 'storyboard.json'), JSON.stringify(storyboard, null, 2))
  const r = spawnSync(process.execPath, [checker, dir, '--json'], { encoding: 'utf8' })
  try {
    return JSON.parse(r.stdout)
  } catch {
    return { crashed: true, stderr: r.stderr, errors: [`CRASH ${r.stderr}`], warnings: [] }
  }
}

let fails = 0
let passes = 0
function expect(name, res, { noErr = [], hasErr = [], hasWarn = [], noCrash = true }) {
  const problems = []
  if (noCrash && res.crashed) problems.push(`crashed: ${res.stderr.trim().split('\n').slice(0, 3).join(' | ')}`)
  for (const re of noErr) for (const e of res.errors.filter((e) => re.test(e))) problems.push(`unexpected error: ${e}`)
  for (const re of hasErr) if (!res.errors.some((e) => re.test(e))) problems.push(`missing error ${re}; errors: ${JSON.stringify(res.errors)}`)
  for (const re of hasWarn) if (!res.warnings.some((w) => re.test(w))) problems.push(`missing warning ${re}; warnings: ${JSON.stringify(res.warnings)}`)
  if (problems.length) {
    fails++
    console.log(`FAIL  ${name}`)
    for (const p of problems) console.log(`        ${p}`)
  } else {
    passes++
    console.log(`ok    ${name}`)
  }
}
const NUM = /number /
const numErr = (v) => new RegExp(`number (\\S+ or )?${v.replace('-', '\\-')}( or \\S+)? in`)

// 1. every scene kind feeds the number pool --------------------------------------------------
{
  const frames = [
    frame({ kind: 'composite', layout: 'row', parts: [
      { title: 'list', scene: { kind: 'linked-list', nodes: [{ id: 'n1', value: 41 }], links: [] } },
      { title: 'arr', scene: { kind: 'array', cells: ['x'] } },
    ] }),
    frame({ kind: 'tree', root: 't1', nodes: [{ id: 't1', value: 37, children: [null, null] }] }),
    frame({ ...graph3, edges: [{ from: 'g0', to: 'g1', weight: 23 }], badges: [{ id: 'g0', text: '29' }] }),
    frame({ kind: 'stack', items: [55], incoming: { value: 66, direction: 'push' } }),
    frame({ kind: 'grid', rows: [[71, null], [null, 72]], rowLabels: ['r 73'] }),
    frame({ kind: 'call-tree', calls: [{ id: 'c1', label: 'fib(13)', parent: null, status: 'returned', result: '= 233' }], stack: ['c1'] }),
    frame({ kind: 'hash-map', buckets: [[{ key: 88, value: 99 }], []], hashing: { key: 88, hash: 88, bucket: 0 } }),
  ]
  const res = film({ frames, beats: [
    { narration: 'Forty-one sits in the list part.' },
    { narration: 'The root holds thirty-seven.' },
    { narration: 'The edge weighs 23 and the badge says 29.' },
    { narration: 'Fifty-five is on the stack and 66 is coming in.' },
    { narration: 'The grid holds 71 and 72, labelled 73.' },
    { narration: 'fib of 13 returns 233.' },
    { narration: 'Key 88 maps to value 99.' },
  ] })
  expect('composite / linked-list / tree / graph / stack / grid / call-tree / hash-map numbers count', res, { noErr: [NUM] })
}
// 1b. ids are not harvested: node id "n7" does not make 7 sayable
{
  const res = film({ frames: [frame({ kind: 'tree', root: 'n7', nodes: [{ id: 'n7', value: 'x', children: [null, null] }] })], beats: [{ narration: 'Seven is not here.' }] })
  expect('node ids are not numbers', res, { hasErr: [numErr('7')] })
}
// 1c. still scenes harvest every kind too
{
  const lesson = { shape: { scene: { kind: 'composite', layout: 'row', parts: [{ scene: { kind: 'tree', root: 'a', nodes: [{ id: 'a', value: 47, children: [] }] } }] } } }
  const res = film({ frames: [frame(graph3)], lesson, beats: [{ narration: 'A tree with forty-seven.', frames: null, still: 'lesson:shape.scene' }, { narration: 'Then the graph.', frames: [0, 0] }] })
  expect('still (lesson:shape.scene, composite of tree) feeds the pool', res, { noErr: [NUM] })
}

// 2. signs ----------------------------------------------------------------------------------
{
  const frames = [frame(graph3, { vars: { x: 3 } }), frame(graph3, { vars: { x: -1 } })]
  expect('"negative 3" when only 3 exists FAILS', film({ frames, beats: [{ narration: 'Then x is negative 3.' }] }), { hasErr: [numErr('-3')] })
  expect('"-3" when only 3 exists FAILS', film({ frames, beats: [{ narration: 'Then x is -3.' }] }), { hasErr: [numErr('-3')] })
  expect('"minus 3" (maybe binary) with 3 passes', film({ frames, beats: [{ narration: 'Then x minus 3 is the gap.' }] }), { noErr: [NUM] })
  expect('"negative one" with -1 passes', film({ frames: [frames[1]], beats: [{ narration: 'Then x is negative one.' }] }), { noErr: [NUM] })
  expect('"−1" (U+2212) with -1 passes', film({ frames: [frames[1]], beats: [{ narration: 'x is now −1.' }] }), { noErr: [NUM] })
  expect('on_screen ranges "0-3", "distance-3" are not negatives', film({ frames, beats: [{ narration: 'Look at x.', on_screen: 'window 0-3; label distance-3' }] }), { noErr: [NUM] })
  expect('"[100,200]" is two numbers, not 100200', film({ frames: [frame({ kind: 'array', cells: [100, 200] })], beats: [{ narration: 'Look.', on_screen: 'cells [100,200]' }] }), { noErr: [NUM] })
}

// 3. "one" as a pronoun / idiom ---------------------------------------------------------------
{
  const frames = [frame(graph3)] // pool: 0 (frame index), 3 (node count)
  const idioms = 'Take the next one, then this one, one at a time, one by one, in one pass, one step further, one more, each one, no one, one of them, at one end, the left one.'
  expect('idiomatic "one" is not a number', film({ frames, beats: [{ narration: idioms, words: 60 }] }), { noErr: [NUM] })
  expect('"plus one" is still checked (FAILS with no 1)', film({ frames, beats: [{ narration: 'Then add plus one to it.' }] }), { hasErr: [numErr('1')] })
  expect('"index one" is still checked', film({ frames, beats: [{ narration: 'Look at index one now.' }] }), { hasErr: [numErr('1')] })
  expect('"seventeen" when no 17 exists FAILS', film({ frames, beats: [{ narration: 'There are seventeen of them.' }] }), { hasErr: [numErr('17')] })
  expect('"two pointers" (technique name) is not a number', film({ frames, beats: [{ narration: 'This is the two pointers idea.' }] }), { noErr: [NUM] })
}

// 4. r_<anchor> cues against a spoken reading ---------------------------------------------------
{
  const anchors = {
    advance: 'Follow the link: curr = curr.next',
    check: 'Is size ≤ capacity ÷ 4, with capacity at least 4?',
    fill: 'dp[i][w] = dp[i − 1][w]',
    heap: 'Is it smaller than its parent, at (i − 1) / 2?',
    drop: 'No: it overlaps, so drop it (removed += 1)',
    ring: 'Dequeue: read the front, then front = (front + 1) % 6',
    done: 'dp[amount], or −1 if it is still ∞',
    odd: 'x ⊕ y',
  }
  const pool = frame({ kind: 'array', cells: [0, 0, 0, 0, 0, 0, 0] })
  const cases = [
    ['advance', "curr equals curr's next", true],
    ['advance', 'curr becomes curr dot next', true],
    ['advance', 'Follow the link: curr = curr.next', true], // literal (back-compat)
    ['check', 'is size at most capacity divided by four', true],
    ['fill', 'dp of i of w equals dp of i minus one of w', true],
    ['heap', 'its parent, at i minus one over two', true],
    ['drop', 'removed plus equals one', true],
    ['ring', 'front becomes front plus one mod six', true],
    ['done', 'or negative one if it is still infinity', true],
    ['advance', 'curr equals prev', false],
    ['check', 'is size at least capacity', false],
    ['advance', 'curr', false], // too short to be a fragment
  ]
  for (const [a, cue, ok] of cases) {
    const res = film({ frames: [pool], anchors, beats: [{ narration: `So ${cue} here.`, cues: { [`r_${a}`]: cue } }] })
    expect(`r_${a} "${cue}" ${ok ? 'matches' : 'FAILS'}`, res, ok ? { noErr: [/rule cue/] } : { hasErr: [/rule cue/] })
  }
  const res = film({ frames: [pool], anchors, sb: { rule_spoken: { odd: 'x xor y' } }, beats: [{ narration: 'So x xor y here.', cues: { r_odd: 'x xor y' } }] })
  expect('rule_spoken override is accepted', res, { noErr: [/rule cue/] })
}

// 5. numbers_ok sources and frame indices ---------------------------------------------------------
{
  const frames = Array.from({ length: 15 }, () => frame(graph3))
  const beats = [
    { narration: 'Fast forward through the run.', frames: [0, 8] },
    { narration: 'Fast forward, step 9 to 14.', frames: [9, 14] },
  ]
  expect('frame indices shown in a beat are sayable ("step 9 to 14")', film({ frames, beats }), { noErr: [NUM] })
  const topics = path.join(kitDir, '..', '..', 'content', 'topics', 'arrays.json')
  if (fs.existsSync(topics)) {
    const len = JSON.parse(fs.readFileSync(topics, 'utf8')).resources?.length
    if (len !== undefined) {
      const res = film({ frames: [frame(graph3)], sb: { lesson: 'arrays' }, beats: [{ narration: `There are ${len + 100} links.`, numbers_ok: { [len + 100]: { why: 'x', from: 'content:resources.length' } } }] })
      expect('numbers_ok content: source resolves (wrong value FAILS)', res, { hasErr: [/numbers_ok .*does not contain/] })
      const res2 = film({ frames: [frame(graph3)], sb: { lesson: 'arrays' }, beats: [{ narration: `There are ${len + 100} links.`, numbers_ok: { [len + 100]: { why: 'x', from: 'content:resources.length' } } }].map((b) => ({ ...b, narration: `There are ${len} links.`, numbers_ok: { [len]: { why: 'x', from: 'content:resources.length' } } })) })
      expect('numbers_ok content:resources.length verifies', res2, { noErr: [NUM, /numbers_ok/] })
    }
  }
  const res3 = film({ frames: [frame(graph3)], beats: [{ narration: 'The name has eleven letters.', numbers_ok: { 11: { why: 'x', from: 'trace:tracer.length' } } }] })
  expect('numbers_ok path .length on a string ("selftest/x" → 10) resolves without throwing', res3, { hasErr: [/does not contain 11 \(got 10\)/] })
}

// 6. chapter: null ------------------------------------------------------------------------------------
{
  const res = film({ frames: [frame(graph3)], beats: [{ narration: 'Hello.' }], sb: {} })
  const dir = path.join(tmpRoot, `f${n - 1}`)
  const sb = JSON.parse(fs.readFileSync(path.join(dir, 'storyboard.json'), 'utf8'))
  sb.scenes.push({ id: 's2', chapter: null, layout: 'stage', beats: [] })
  fs.writeFileSync(path.join(dir, 'storyboard.json'), JSON.stringify(sb))
  const r = spawnSync(process.execPath, [checker, dir, '--json'], { encoding: 'utf8' })
  expect('chapter: null does not crash', r.status === 0 || r.stdout.startsWith('{') ? JSON.parse(r.stdout) : { crashed: true, stderr: r.stderr, errors: [], warnings: [] }, {})
  void res
}

// 7. short length: 120–150 s needs long_reason ------------------------------------------------------------
{
  const frames = Array.from({ length: 4 }, () => frame(graph3))
  const mk = (words, sb) => film({ frames, sb, beats: Array.from({ length: 4 }, () => ({ narration: 'Look.', words })) })
  expect('short ~134 s without long_reason FAILS', mk(85, {}), { hasErr: [/estimated .*long_reason/] })
  expect('short ~134 s with long_reason only WARNS', mk(85, { long_reason: 'two runs needed' }), { noErr: [/estimated/], hasWarn: [/over 120 s/] })
  expect('short ~161 s with long_reason FAILS', mk(103, { long_reason: 'two runs needed' }), { hasErr: [/estimated .*150 s at most/] })
  expect('short ~100 s passes the length check', mk(64, {}), { noErr: [/estimated/] })
}

console.log(`\n${passes}/${passes + fails} selftest assertions passed`)
fs.rmSync(tmpRoot, { recursive: true, force: true })
process.exit(fails ? 1 : 0)
