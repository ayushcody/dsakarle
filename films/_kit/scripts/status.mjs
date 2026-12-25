// Regenerate films/STATUS.md: one row per film, from the storyboards and check-storyboard.mjs --json.
//   node films/_kit/scripts/status.mjs
// Columns after "storyboard" are filled by hand (or later scripts) as each film moves through the gates.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'films'
const dirs = []
const walk = (d) => {
  if (existsSync(join(d, 'storyboard.json'))) return dirs.push(d)
  for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory() && !['_kit', '_review', 'data', 'video', 'out'].includes(e.name)) walk(join(d, e.name))
}
walk(ROOT)
dirs.sort((a, b) => (a.includes('_lessons') === b.includes('_lessons') ? a.localeCompare(b) : a.includes('_lessons') ? -1 : 1))
const prev = existsSync(join(ROOT, 'STATUS.md')) ? readFileSync(join(ROOT, 'STATUS.md'), 'utf8') : ''
const keep = Object.fromEntries(prev.split('\n').filter((l) => l.startsWith('| `')).map((l) => [l.split('|')[1].trim(), l.split('|').slice(6, 10).map((c) => c.trim())]))
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const rows = dirs.map((d) => {
  let j = null, pass = false
  try { j = JSON.parse(execFileSync('node', ['films/_kit/check-storyboard.mjs', d, '--json'], { encoding: 'utf8' })); pass = true }
  catch (e) { try { j = JSON.parse(e.stdout) } catch { j = null } }
  const id = d.replace(/^films\//, '')
  const k = keep['`' + id + '`'] || ['—', '—', '—', '—']
  return `| \`${id}\` | ${j?.kind ?? '?'} | ✔ | ${pass ? '✔' : '✘'} | ${j ? mmss(j.total) + ' (est.)' : '?'} | ${k.join(' | ')} |`
})
const out = `# Films status

One row per film. Regenerate with \`node films/_kit/scripts/status.mjs\` (keeps the hand-filled columns).
Gates: storyboard (Gate 1) → voice → keyframes (Gate 2) → render → published. "est." lengths are 155 wpm estimates until voiced.

| Film | Kind | Exported | Storyboard (checker) | Length | Gate 1 approved | Voice | Keyframes (Gate 2) | Rendered / published |
|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}

${dirs.length} films.
`
writeFileSync(join(ROOT, 'STATUS.md'), out)
console.log(`films/STATUS.md: ${dirs.length} films`)
