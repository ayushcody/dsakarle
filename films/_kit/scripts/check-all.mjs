#!/usr/bin/env node
/**
 * check-all.mjs — run check-storyboard.mjs on every storyboard under films/.
 *
 *   node films/_kit/scripts/check-all.mjs [--verbose] [filter]
 *
 * One line per film: PASS/FAIL, estimated seconds, warning count (and, with --verbose or on
 * FAIL, the errors). A summary at the end. Exit 1 if any film fails.
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const kitDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const filmsDir = path.join(kitDir, '..')
const checker = path.join(kitDir, 'check-storyboard.mjs')
const args = process.argv.slice(2)
const verbose = args.includes('--verbose')
const filter = args.find((a) => !a.startsWith('--'))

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
let pass = 0
let fail = 0
let warnTotal = 0
const failed = []
for (const d of dirs) {
  const rel = path.relative(path.join(filmsDir, '..'), d)
  const r = spawnSync(process.execPath, [checker, d, '--json'], { encoding: 'utf8' })
  let res
  try {
    res = JSON.parse(r.stdout)
  } catch {
    fail++
    failed.push(rel)
    console.log(`FAIL  ${rel.padEnd(48)}  checker crashed: ${(r.stderr || '').trim().split('\n').slice(-1)[0] || r.status}`)
    continue
  }
  const ok = r.status === 0 && res.errors.length === 0
  ok ? pass++ : (fail++, failed.push(rel))
  warnTotal += res.warnings.length
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${rel.padEnd(48)} ${res.total.toFixed(1).padStart(6)} s  ${String(res.warnings.length).padStart(2)} warning(s)${ok ? '' : `  ${res.errors.length} error(s)`}`)
  if (!ok || verbose) for (const e of res.errors) console.log(`        ERROR ${e}`)
  if (verbose) for (const w of res.warnings) console.log(`        WARN  ${w}`)
}
console.log(`\n${pass}/${dirs.length} PASS, ${fail} FAIL, ${warnTotal} warning(s) in total`)
if (failed.length) console.log('failed: ' + failed.join(', '))
process.exit(fail ? 1 : 0)
