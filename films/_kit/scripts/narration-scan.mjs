import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'
const root = '/home/user/ayushcody/dsakarle'
const files = execSync('find films -name storyboard.json -not -path "*/_kit/*"', { cwd: root }).toString().trim().split('\n').sort()
const RULES = [
  ['dotted identifier', /\b[A-Za-z_]\w*\.[A-Za-z_]\w*(?:\.\w+)*/g, (m) => !/^(e\.g|i\.e|etc\.)/i.test(m)],
  ['index brackets', /[A-Za-z_]\w*\s*\[[^\]]*\]/g],
  ['brackets', /[\[\]{}]/g],
  ['parentheses', /[A-Za-z_]*\([^)]*\)?|\)/g],
  ['camelCase', /\b[a-z]+[A-Z][A-Za-z0-9]*\b/g],
  ['snake_case', /\b\w+_\w+\b/g],
  ['operator', /==|!=|<=|>=|\+=|-=|=>|->|=|<|>|\+|\*|\/|%|\^|&&|\|\||&|\|/g],
  ['math symbol', /[×÷≤≥−∞→←⇒≠√²³∑·…]/g],
  ['signed number', /(?:^|[\s(\[,])-\d+/g],
  ['backtick / hash / at', /[`#@~]/g],
]
const ctx = (text, i, len) => {
  const a = Math.max(0, i - 25), b = Math.min(text.length, i + len + 25)
  return (a > 0 ? '…' : '') + text.slice(a, b).replace(/\s+/g, ' ') + (b < text.length ? '…' : '')
}
let out = []
let films = 0, beats = 0, hits = 0
const counts = {}
for (const f of files) {
  const sb = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'))
  const dir = path.dirname(f)
  const rows = []
  for (const sc of sb.scenes || []) for (const b of sc.beats || []) {
    const t = b.narration || ''
    const found = []
    const covered = []
    for (const [name, re, ok] of RULES) {
      for (const m of t.matchAll(re)) {
        const s = m[0].trim(); if (!s) continue
        const at = m.index + m[0].indexOf(s)
        if (ok && !ok(s)) continue
        if (covered.some(([x, y]) => at >= x && at < y)) continue
        covered.push([at, at + s.length])
        let kind = name
        if (name === 'parentheses') {
          if (/^O\(/.test(s)) kind = 'big-O'
          else if (/^\(\s*-?\d+\s*,\s*-?\d+\s*\)$/.test(s)) kind = 'coordinate (r,c)'
          else if (/^\([A-Za-z ,'’-]+\)$/.test(s)) kind = 'parenthetical words (low priority)'
          else if (/^[A-Za-z_]\w*\(/.test(s)) kind = 'call f(x)'
        }
        found.push({ name: kind, s, at, snip: ctx(t, at, s.length) })
      }
    }
    if (found.length) {
      found.sort((a, b) => a.at - b.at)
      rows.push({ beat: b.id, found })
      for (const x of found) counts[x.name] = (counts[x.name] || 0) + 1
    }
  }
  if (rows.length) {
    films++
    out.push(`\n## ${dir}\n`)
    out.push('| Beat | Kind | Token | Context |', '|---|---|---|---|')
    for (const r of rows) {
      beats++
      for (const x of r.found) {
        hits++
        const esc = (s) => s.replace(/\|/g, '\\|').replace(/`/g, "'")
        out.push(`| ${r.beat} | ${x.name} | \`${esc(x.s)}\` | ${esc(x.snip)} |`)
      }
    }
  }
}
const head = [
  '# Narration scan: code and symbols a TTS voice will misread',
  '',
  `Generated ${new Date().toISOString().slice(0, 10)} by scanning \`beats[].narration\` in every storyboard under films/ (${files.length} storyboards).`,
  'Only `narration` is scanned (that is what the voice reads); `on_screen` and `cues` are not.',
  '',
  'Flagged: dotted identifiers (curr.next), index brackets (nums[i]), other brackets, parentheses (incl. O(n)), camelCase, snake_case,',
  'operators (= == < > + * / % += -> &&), math symbols (× ÷ ≤ ≥ − ∞ →), attached signs (-1), backticks/#/@.',
  'Rewrite each into words ("curr dot next" or "the next node", "nums of i", "big O of n", "i minus one", "negative one", "at most").',
  'Note: when a flagged snippet is also a cue phrase (`fN` or `r_<anchor>`), change the cue to the same new words;',
  'the checker matches `r_` cues against a spoken reading of the anchor (see the header of films/_kit/check-storyboard.mjs).',
  '',
  `**Summary:** ${films} films, ${beats} beats, ${hits} flagged snippets.`,
  '',
  'By kind: ' + Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '),
]
fs.writeFileSync(path.join(root, 'films/_review/narration-scan.md'), head.join('\n') + '\n' + out.join('\n') + '\n')
console.log({ films, beats, hits, counts })
