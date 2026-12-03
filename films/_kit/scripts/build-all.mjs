#!/usr/bin/env node
/**
 * build-all.mjs: run build-film.mjs on every storyboard under films/.
 *
 *   node films/_kit/scripts/build-all.mjs [--verbose] [--jobs N] [filter]
 *
 * One line per film: PASS/FAIL, duration, stage layout per track (panel / wide) and, on FAIL (or with
 * --verbose), the problems. A summary at the end. Exit 1 if any film fails. Films build in parallel
 * child processes (default: 4), each one exactly `node films/_kit/build-film.mjs <dir> --quiet`.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const kitDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const filmsDir = path.join(kitDir, '..')
const builder = path.join(kitDir, 'build-film.mjs')
const args = process.argv.slice(2)
const verbose = args.includes('--verbose')
const ji = args.indexOf('--jobs')
const jobs = Math.max(1, ji >= 0 ? Number(args[ji + 1]) || 1 : Math.min(4, os.cpus().length))
const filter = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--jobs')

function find(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) find(p, out)
    else if (e.name === 'storyboard.json') out.push(dir)
  }
  return out
}

const dirs = find(filmsDir)
  .filter((d) => !path.relative(filmsDir, d).startsWith('_kit'))
  .filter((d) => !filter || path.relative(filmsDir, d).includes(filter))
  .sort()

function run(d) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [builder, d, '--quiet'], { stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    p.stdout.on('data', (b) => (out += b))
    p.stderr.on('data', (b) => (err += b))
    p.on('close', (code) => resolve({ code, out, err }))
  })
}

const results = new Array(dirs.length)
let next = 0
let printed = 0
let pass = 0
let wideCount = 0
const failed = []
function flush() {
  while (printed < dirs.length && results[printed]) {
    const d = dirs[printed]
    const r = results[printed]
    const rel = path.relative(path.join(filmsDir, '..'), d)
    let info = ''
    if (r.code === 0) {
      pass++
      try {
        const m = JSON.parse(fs.readFileSync(path.join(d, 'out/manifest.partial.json'), 'utf8'))
        const src = fs.readFileSync(path.join(d, 'video/assets/film-data.js'), 'utf8')
        const plan = JSON.parse(src.slice(src.indexOf('export default ') + 15))
        const wide = Object.entries(plan.stageLayout || {}).filter(([, v]) => v.layout === 'wide').map(([k]) => k)
        if (wide.length) wideCount++
        info = `${m.duration.toFixed(1).padStart(6)} s${wide.length ? `  wide stage: ${wide.join(', ')}` : ''}`
      } catch {}
    } else failed.push(rel)
    console.log(`${r.code === 0 ? 'PASS' : 'FAIL'}  ${rel.padEnd(48)} ${info}`)
    if (r.code !== 0 || verbose) for (const l of (r.err || r.out).trim().split('\n').filter(Boolean)) console.log(`        ${l}`)
    printed++
  }
}
async function worker() {
  while (next < dirs.length) {
    const i = next++
    results[i] = await run(dirs[i])
    flush()
  }
}
await Promise.all(Array.from({ length: jobs }, worker))
flush()
console.log(`\n${pass}/${dirs.length} PASS, ${dirs.length - pass} FAIL (${wideCount} film${wideCount === 1 ? '' : 's'} use the wide stage for a track)`)
if (failed.length) console.log('failed: ' + failed.join(', '))
process.exit(failed.length ? 1 : 0)
