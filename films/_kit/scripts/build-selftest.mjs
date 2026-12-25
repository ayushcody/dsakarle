#!/usr/bin/env node
// Self-test for build-film.mjs: builds a tiny inline storyboard against the max-sum-k trace into a temp dir,
// checks the manifest, then checks that every failure mode fails loudly (and the CLI exits non-zero).
//
//   node films/_kit/scripts/build-selftest.mjs [--keep]

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildFilm } from '../build-film.mjs'
import { FilmError, TIMING, findPhrase, tokens } from '../lib/plan.mjs'

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TRACE = path.resolve(KIT, '../sliding-window/max-sum-k/data/trace.json')
const trace = JSON.parse(readFileSync(TRACE, 'utf8'))
const keep = process.argv.includes('--keep')
const root = mkdtempSync(path.join(os.tmpdir(), 'film-selftest-'))

const N1 = 'Here are six numbers, two one five one three two, and we want the three in a row with the biggest sum. Start with an empty window that will hold three numbers. Right adds two, then one, so the sum is three. Then five, and the window is full at eight.'
const N2 = 'Now the window must slide along the row. Right adds one and the sum becomes nine, which is one too many numbers. Left drops the two and the sum is back to seven. That is the whole trick: one add and one drop, never a fresh sum from scratch.'
const N3 = 'So why does this work so well? Each number joins the window once and leaves it at most once, so the total work grows in step with the length of the row, not with the window size. That is big O of n time and big O of one space.'

function storyboard(over = {}) {
  return {
    id: 'selftest/max-sum-k',
    kind: 'short',
    title: 'Self-test film',
    lesson: 'sliding-window',
    voice: 'Charon',
    trace: TRACE,
    cost: { time: 'O(n)', space: 'O(1)' },
    scenes: [
      {
        id: 's01', title: 'Fill', chapter: 'Fill the window', layout: 'stage',
        beats: [{
          id: 'b1', speaker: 'narrator', narration: N1, frames: [0, 4],
          predict: { frame: 4, tag: 'expand-or-shrink' },
          notes: [{ target: 'window', text: 'k = 3', cue: 'f3' }],
          cues: { r_init: 'Start with an empty window', f1: 'Right adds two', f2: 'the sum is three', f3: 'Then five', f4: 'full at eight' },
        }],
      },
      {
        id: 's02', title: 'Slide', chapter: 'Slide', layout: 'stage',
        beats: [{
          id: 'b2', speaker: 'narrator', narration: N2, frames: [5, 7],
          cues: { f5: 'the sum becomes nine', f6: 'back to seven', f7: 'the whole trick', cost: 'one add and one drop' },
        }],
      },
      {
        id: 's03', title: 'Why', chapter: 'Why it works', layout: 'page',
        page: { eyebrow: 'Why it works', title: 'Update the edges, not the sum', lines: ['Each number joins once.', { text: 'and leaves at most once', hand: true, cue: 'leaves' }] },
        beats: [{ id: 'b3', speaker: 'narrator', narration: N3, cues: { leaves: 'leaves it at most once' } }],
      },
    ],
    ...over,
  }
}

function setup(name, sb, extra) {
  const dir = path.join(root, name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'storyboard.json'), JSON.stringify(sb, null, 2))
  if (extra) extra(dir)
  return dir
}

const words = (n) => n.split(/\s+/).filter(Boolean)
let passed = 0
const ok = (msg) => { passed++; console.log(`  ok  ${msg}`) }

// ---------------------------------------------------------------- 1. a good build (estimated timing)
console.log('build (estimated timing)')
{
  const dir = setup('good', storyboard())
  const { manifest: m, plan, summary } = await buildFilm(dir)
  const disk = JSON.parse(readFileSync(path.join(dir, 'out/manifest.partial.json'), 'utf8'))
  assert.deepEqual(disk, m)
  for (const k of ['id', 'kind', 'lesson', 'duration', 'voice', 'chapters', 'sync', 'predicts', 'transcript', 'estimated']) assert.ok(k in m, `manifest has ${k}`)
  ok('manifest written with every field')
  assert.equal(m.estimated, true)
  ok('estimated: true without audio/words')
  for (let i = 1; i < m.sync.length; i++) {
    assert.ok(m.sync[i].t > m.sync[i - 1].t, `sync t increases at ${i}`)
    assert.ok(m.sync[i].frame >= m.sync[i - 1].frame, `sync frames never go back at ${i}`)
  }
  ok(`sync strictly increasing (${m.sync.length} entries)`)
  const shown = [0, 1, 2, 3, 4, 5, 6, 7]
  assert.deepEqual(m.sync.map((s) => s.frame), shown)
  ok('every shown frame has a sync entry')
  assert.equal(m.chapters.length, 3)
  for (const c of m.chapters) assert.ok(c.t < m.duration, `chapter ${c.title} before end`)
  assert.equal(m.chapters[0].t, TIMING.title)
  ok('chapters start in order and before the end')
  // durations: title + Σ(words/155·60 + air) + predict hold + end card
  const est = (n) => (words(n).length / TIMING.wpm) * 60
  const expected = TIMING.title + est(N1) + 0.2 + TIMING.predictHold + TIMING.xfade + est(N2) + TIMING.air + est(N3) + TIMING.air + TIMING.end
  assert.ok(Math.abs(m.duration - expected) < 0.02, `duration ${m.duration} ≈ ${expected.toFixed(2)}`)
  ok(`duration ${m.duration} s matches the 155 wpm estimate`)
  // cue f2 "the sum is three" sits at its word index / words × speech
  const i2 = findPhrase(tokens(N1), 'the sum is three')
  const t2 = TIMING.title + (i2 / words(N1).length) * est(N1)
  assert.ok(Math.abs(m.sync[2].t - t2) < 0.01, `f2 at ${m.sync[2].t} ≈ ${t2.toFixed(2)}`)
  ok('frame cue lands at its word (estimated)')
  assert.equal(m.predicts.length, 1)
  assert.equal(m.predicts[0].frame, 4)
  assert.equal(m.predicts[0].tag, 'expand-or-shrink')
  assert.ok(m.predicts[0].t > m.sync.find((s) => s.frame === 4).t)
  ok('predict pause after its frame, with the tag')
  assert.ok(m.transcript.length >= 6 && m.transcript.every((l, i, a) => i === 0 || l.t >= a[i - 1].t))
  assert.equal(m.transcript[m.transcript.length - 1].chapter, 2)
  ok('transcript lines are timed and chaptered')
  assert.ok(existsSync(path.join(dir, 'video/index.html')) && existsSync(path.join(dir, 'video/assets/film-data.js')) && existsSync(path.join(dir, 'video/assets/kit/film-stage.js')) && existsSync(path.join(dir, 'video/assets/data/main.trace.json')))
  const html = readFileSync(path.join(dir, 'video/index.html'), 'utf8')
  assert.ok(html.includes(`data-duration="${plan.duration}"`) && !html.includes('{{'))
  ok('HyperFrames project written (index.html, kit, trace, plan)')
  assert.equal(plan.notes.length, 1)
  assert.equal(plan.costs.length, 1)
  assert.equal(plan.railReveals.length, 1)
  assert.deepEqual(plan.segments.map((s) => s.type), ['title', 'stage', 'stage', 'page', 'end'])
  ok('notes, cost cue, rule reveal and page segment planned')
  assert.equal(summary.beats.length, 3)
}

// ---------------------------------------------------------------- 2. word timings
console.log('build (word timings)')
{
  const dir = setup('words', storyboard(), (d) => {
    mkdirSync(path.join(d, 'build/words'), { recursive: true })
    for (const [id, n] of [['b1', N1], ['b2', N2], ['b3', N3]]) {
      const ws = words(n).map((w, i) => ({ word: w, start: +(0.1 + i * 0.4).toFixed(2), end: +(0.1 + i * 0.4 + 0.35).toFixed(2) }))
      writeFileSync(path.join(d, `build/words/${id}.json`), JSON.stringify(id === 'b2' ? { words: ws } : ws))
    }
  })
  const { manifest: m } = await buildFilm(dir)
  assert.equal(m.estimated, false)
  const i2 = findPhrase(tokens(N1), 'the sum is three')
  assert.ok(Math.abs(m.sync[2].t - (TIMING.title + 0.1 + i2 * 0.4)) < 0.01)
  ok('cue lands on the word start from build/words; estimated: false')
}

{
  // transcribers spell numbers out and split or join tokens differently from the script
  assert.equal(findPhrase(tokens('and the sum becomes nine'), 'the sum becomes 9'), 1)
  assert.equal(findPhrase(tokens('add two to make twenty one'), 'add 2 to make 21'), 0)
  assert.equal(findPhrase(tokens('the best window holds 513'), 'holds 5, 1, 3'), 3)
  assert.equal(findPhrase(tokens('this takes bag o of n time'), 'big O of n time'), -1)
  assert.equal(findPhrase(tokens('this takes bag o of n time'), 'big O of n time', 0, true), 2)
  assert.equal(findPhrase(tokens('the total is three'), 'the sum is three'), -1)
  ok('cue matching: number words, re-split tokens, one misheard word only in transcribed audio')
}

// ---------------------------------------------------------------- 3. failure modes
console.log('failure modes')
async function expectFail(name, sb, re) {
  const dir = setup(name, sb)
  await assert.rejects(buildFilm(dir), (e) => {
    assert.ok(e instanceof FilmError, `${name}: FilmError, got ${e}`)
    assert.match(e.message, re)
    return true
  })
  ok(`${name}: ${re}`)
  return dir
}
const mut = (f) => { const sb = storyboard(); f(sb); return sb }

const missDir = await expectFail('missing-cue', mut((sb) => { delete sb.scenes[0].beats[0].cues.f3 }), /frame 3 is shown but has no cue f3/)
await expectFail('backwards', mut((sb) => { sb.scenes[1].beats[0].frames = [3, 7] }), /frames go backwards/)
await expectFail('outside-trace', mut((sb) => { sb.scenes[1].beats[0].frames = [5, trace.frames.length] }), /outside the trace/)
await expectFail('bad-predict-tag', mut((sb) => { sb.scenes[0].beats[0].predict.tag = 'grow-or-not' }), /predict tag "grow-or-not" is not one of the trace's predict tags/)
await expectFail('small-text', mut((sb) => { sb.type = { rule: 28 } }), /font size too small: type\.rule = 28 px \(minimum 32 px\)/)
await expectFail('small-eyebrow', mut((sb) => { sb.type = { eyebrow: 20 } }), /type\.eyebrow = 20 px \(minimum 24 px\)/)
await expectFail('small-note', mut((sb) => { sb.scenes[0].beats[0].notes[0].size = 30 }), /note\.note = 30 px/)
await expectFail('cue-not-spoken', mut((sb) => { sb.scenes[0].beats[0].cues.f2 = 'the total is three' }), /cue f2 "the total is three" is not in the narration/)
await expectFail('cue-out-of-order', mut((sb) => { sb.scenes[1].beats[0].cues.f6 = 'the sum becomes nine'; sb.scenes[1].beats[0].cues.f5 = 'back to seven' }), /cue f6 is spoken before the cue of frame 5/)
await expectFail('cue-outside-beat', mut((sb) => { sb.scenes[1].beats[0].cues.f9 = 'never a fresh sum' }), /cue f9 is outside the beat's frames/)
await expectFail('predict-mid-beat', mut((sb) => { sb.scenes[0].beats[0].predict.frame = 2 }), /must be the first or last frame/)

// ---------------------------------------------------------------- 4. the CLI exits non-zero with the message
{
  const r = spawnSync(process.execPath, [path.join(KIT, 'build-film.mjs'), missDir], { encoding: 'utf8' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /build-film: .*no cue f3/s)
  ok('CLI exits 1 and names the problem')
}

console.log(`\n${passed} checks passed`)
if (keep) console.log(`kept ${root}`)
else rmSync(root, { recursive: true, force: true })
