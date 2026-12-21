// Point every film's media links (content/films/*.json) at a base: the R2 address to go live, or back to local.
//   node films/_kit3d/media_base.mjs https://media.dsakarle.ayushchougula.in    go live (adds ?v=<content hash>)
//   node films/_kit3d/media_base.mjs /films-media                               back to the local copies, no hash
//   node films/_kit3d/media_base.mjs <base> --check                             change nothing; exit 1 if any file would change
// A link is any string that ends in a path under public/films-media, whatever base it has now, so the script can be
// re-run after publish.mjs adds a short with local links. Every linked file must exist in public/films-media: the hash
// comes from it, and a missing file stops the script before anything is written. The hash makes each URL change when
// its file changes, so the bucket can serve everything with an immutable year-long cache.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const MEDIA = path.join(REPO, 'public/films-media')
const DIR = path.join(REPO, 'content/films')
const args = process.argv.slice(2)
const check = args.includes('--check')
const base = (args.find((a) => !a.startsWith('--')) ?? '').replace(/\/$/, '')
if (!/^(https:\/\/[^\s/]+(\/\S*)?|\/[^\s/]\S*)$/.test(base)) {
  console.error('usage: node films/_kit3d/media_base.mjs <https://media.host | /films-media> [--check]')
  process.exit(2)
}
const local = base.startsWith('/')

// Known film folders, so a link is recognised by "<folder>/<file>" at its end, with any base and any ?v= query.
const folders = new Set(fs.readdirSync(MEDIA, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name))
const hashes = new Map()
function hashOf(rel) {
  if (!hashes.has(rel)) {
    const h = crypto.createHash('sha256')
    const fd = fs.openSync(path.join(MEDIA, rel), 'r')
    const buf = Buffer.alloc(1 << 20)
    for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0; ) h.update(buf.subarray(0, n))
    fs.closeSync(fd)
    hashes.set(rel, h.digest('hex').slice(0, 10))
  }
  return hashes.get(rel)
}

const missing = []
function rewrite(v) {
  if (typeof v === 'string') {
    const m = v.match(/^(?:https:\/\/[^\s/]+(?:\/[^\s?]*?)?|\/[^\s?]*?)\/([^/\s?]+)\/([^/\s?]+\.[a-z0-9]+)(?:\?v=[\w-]*)?$/i)
    if (!m || !folders.has(m[1])) return v
    const rel = `${m[1]}/${m[2]}`
    if (!fs.existsSync(path.join(MEDIA, rel))) {
      missing.push(rel)
      return v
    }
    return local ? `${base}/${rel}` : `${base}/${rel}?v=${hashOf(rel)}`
  }
  if (Array.isArray(v)) return v.map(rewrite)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rewrite(x)]))
  return v
}

const plans = []
for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.json')).sort()) {
  const file = path.join(DIR, f)
  const before = fs.readFileSync(file, 'utf8')
  const after = JSON.stringify(rewrite(JSON.parse(before)), null, 2) + (before.endsWith('\n') ? '\n' : '')
  if (after !== before) plans.push({ f, file, after, links: [...after.matchAll(new RegExp(`"${base.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}/`, 'g'))].length })
}
if (missing.length) {
  console.error(`Stopped, nothing written: ${missing.length} linked file(s) are not in public/films-media, e.g. ${[...new Set(missing)].slice(0, 5).join(', ')}`)
  process.exit(1)
}
if (check) {
  console.log(plans.length ? `${plans.length} film file(s) would change: ${plans.map((p) => p.f).join(', ')}` : `all film links already use ${base}`)
  process.exit(plans.length ? 1 : 0)
}
for (const p of plans) {
  const tmp = `${p.file}.tmp-${process.pid}`
  fs.writeFileSync(tmp, p.after)
  fs.renameSync(tmp, p.file)
  console.log(`${p.f}: ${p.links} links -> ${base}`)
}
console.log(plans.length ? `${plans.length} film file(s) updated. Next: npm run validate` : `all film links already use ${base}`)
