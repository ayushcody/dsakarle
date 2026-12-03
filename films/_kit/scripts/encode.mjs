#!/usr/bin/env node
// Encode a rendered film for the site and write its manifest (references/production.md → Delivery ladder).
//
//   node films/_kit/scripts/encode.mjs <film_dir> [--base <url>] [--manifest-dir content/films] [--force]
//
// Reads   <film_dir>/out/light.mp4, out/dark.mp4, out/manifest.partial.json, storyboard.json,
//         build/words/<beat>.json and video/index.html (where each beat's audio starts).
// Writes  <film_dir>/out/delivery/{light,dark}-{1080,720}.mp4, poster-{light,dark}.webp,
//         loop-gallery-{light,dark}.mp4, loop-gallery-poster-{light,dark}.webp, captions.en.vtt
//         <manifest-dir>/<id with / → __>.json  (media URLs = <base>/<file>/<name>)
// --base defaults to /films-media (served from public/films-media/, git-ignored) so a film can be checked
// on the local site before it is uploaded; pass the CDN base (e.g. https://media.example.com/films/v1) to publish.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync, rmSync } from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const dir = path.resolve(args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1]?.startsWith('--') !== true) || '')
const FORCE = args.includes('--force')
const BASE = opt('--base', '/films-media').replace(/\/$/, '')
const MANIFEST_DIR = path.resolve(opt('--manifest-dir', 'content/films'))
const FF = process.env.FFMPEG || 'ffmpeg'

const partial = JSON.parse(readFileSync(path.join(dir, 'out/manifest.partial.json'), 'utf8'))
const sb = JSON.parse(readFileSync(path.join(dir, 'storyboard.json'), 'utf8'))
if (partial.estimated) throw new Error(`${partial.id}: manifest has estimated timings; voice and rebuild before encoding`)
const file = partial.id.replace(/\//g, '__')
const out = path.join(dir, 'out/delivery')
mkdirSync(out, { recursive: true })

const ff = (...a) => execFileSync(FF, ['-loglevel', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] })
const fresh = (dst, src) => !FORCE && existsSync(dst) && statSync(dst).mtimeMs > statSync(src).mtimeMs
// WebP via cwebp (Homebrew ffmpeg is often built without libwebp): ffmpeg writes a PNG, cwebp converts it.
const webp = (ffIn, dst, q) => {
  const png = dst.replace(/\.webp$/, '.tmp.png')
  ff(...ffIn, '-frames:v', '1', png)
  execFileSync(process.env.CWEBP || 'cwebp', ['-quiet', '-q', String(q), png, '-o', dst])
  rmSync(png)
}
const H264 = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']

// ---- poster time: the predict pause when there is one (the film's question), else the second chapter, settled
const chapters = partial.chapters
const posterT = partial.predicts?.length
  ? partial.predicts[0].t + 0.6
  : (chapters[Math.min(1, chapters.length - 1)].t + 1.5)
// ---- gallery loop: 4 s from the middle of the busiest chapter (most sync points), crossfaded into its own start
const syncs = partial.sync || []
let loopT = posterT
if (syncs.length > 2) {
  const counts = chapters.map((c, i) => syncs.filter((s) => s.t >= c.t && s.t < (chapters[i + 1]?.t ?? Infinity)).length)
  const ci = counts.indexOf(Math.max(...counts))
  const inCh = syncs.filter((s) => s.t >= chapters[ci].t && s.t < (chapters[ci + 1]?.t ?? Infinity))
  loopT = Math.max(0, inCh[Math.floor(inCh.length / 2)].t - 1)
}
loopT = Math.min(loopT, partial.duration - 5)

for (const theme of ['light', 'dark']) {
  const src = path.join(dir, `out/${theme}.mp4`)
  if (!existsSync(src)) throw new Error(`${partial.id}: missing out/${theme}.mp4; render it first`)
  const d = (n) => path.join(out, n)
  if (!fresh(d(`${theme}-1080.mp4`), src)) ff('-i', src, ...H264, '-crf', '20', '-c:a', 'aac', '-b:a', '128k', d(`${theme}-1080.mp4`))
  if (!fresh(d(`${theme}-720.mp4`), src)) ff('-i', src, '-vf', 'scale=1280:720:flags=lanczos', ...H264, '-crf', '22', '-c:a', 'aac', '-b:a', '128k', d(`${theme}-720.mp4`))
  if (!fresh(d(`poster-${theme}.webp`), src)) webp(['-ss', String(posterT), '-i', src, '-vf', 'scale=1280:-2:flags=lanczos'], d(`poster-${theme}.webp`), 82)
  if (!fresh(d(`loop-gallery-${theme}.mp4`), src)) {
    // main = [0.5, 4.5] of the clip, head = [0, 0.5]; main's tail fades into head, so the last frame is the first.
    ff('-ss', String(loopT), '-t', '4.5', '-i', src, '-filter_complex',
      '[0:v]scale=960:540:flags=lanczos,fps=30,split[a][b];[a]trim=0.5:4.5,setpts=PTS-STARTPTS[m];[b]trim=0:0.5,setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=0.5:offset=3.5[v]',
      '-map', '[v]', '-an', ...H264, '-crf', '24', d(`loop-gallery-${theme}.mp4`))
    webp(['-i', d(`loop-gallery-${theme}.mp4`)], d(`loop-gallery-poster-${theme}.webp`), 80)
  }
}

// ---- captions: the script's words (not the transcriber's), timed by the transcriber's words
const html = readFileSync(path.join(dir, 'video/index.html'), 'utf8')
const audioStart = Object.fromEntries([...html.matchAll(/<audio id="vo-([^"]+)"[^>]*data-start="([\d.]+)"/g)].map((m) => [m[1], Number(m[2])]))
const cues = []
for (const scene of sb.scenes) for (const beat of scene.beats) {
  const t0 = audioStart[beat.id]
  const wf = path.join(dir, 'build/words', `${beat.id}.json`)
  if (t0 === undefined || !existsSync(wf)) throw new Error(`${partial.id}: beat ${beat.id} has no audio or word timings`)
  const asr = JSON.parse(readFileSync(wf, 'utf8'))
  const words = beat.narration.split(/\s+/).filter(Boolean)
  const at = (i) => asr[Math.min(asr.length - 1, Math.round((i / words.length) * asr.length))]
  let cur = []
  const flush = (endIdx) => {
    if (!cur.length) return
    const a = at(cur[0]).start, b = at(endIdx - 1).end
    cues.push({ start: t0 + a, end: t0 + Math.max(b, a + 1), text: cur.map((i) => words[i]).join(' ') })
    cur = []
  }
  words.forEach((w, i) => {
    const text = [...cur, i].map((k) => words[k]).join(' ')
    const dur = at(i).end - (cur.length ? at(cur[0]).start : at(i).start)
    if (cur.length && (text.length > 84 || dur > 6)) flush(i)
    cur.push(i)
    const len = cur.map((k) => words[k]).join(' ').length
    if (/[.!?]$/.test(w) && len >= 8) flush(i + 1)
    else if ((/[:;]$/.test(w) && len >= 18) || (/,$/.test(w) && len > 30)) flush(i + 1)
  })
  flush(words.length)
}
const wrap = (t) => {
  if (t.length <= 42) return t
  const mid = t.length / 2
  let best = -1
  for (let i = t.indexOf(' '); i >= 0; i = t.indexOf(' ', i + 1)) if (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) best = i
  return best < 0 ? t : `${t.slice(0, best)}\n${t.slice(best + 1)}`
}
const ts = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}` }
for (let i = 0; i < cues.length - 1; i++) cues[i].end = Math.min(cues[i].end, cues[i + 1].start - 0.01)
writeFileSync(path.join(out, 'captions.en.vtt'), 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${wrap(c.text)}\n`).join('\n'))

// ---- manifest
const url = (n) => `${BASE}/${file}/${n}`
const manifest = {
  id: partial.id, kind: partial.kind, lesson: partial.lesson,
  ...(partial.track ? { track: partial.track } : {}),
  duration: partial.duration, voice: partial.voice, updated: new Date().toISOString().slice(0, 10),
  sources: Object.fromEntries(['light', 'dark'].map((t) => [t, { 1080: url(`${t}-1080.mp4`), 720: url(`${t}-720.mp4`) }])),
  poster: { light: url('poster-light.webp'), dark: url('poster-dark.webp') },
  captions: { en: url('captions.en.vtt') },
  transcript: partial.transcript, chapters: partial.chapters,
  ...(partial.sync ? { sync: partial.sync } : {}),
  ...(partial.predicts?.length ? { predicts: partial.predicts } : {}),
  loops: { gallery: { light: url('loop-gallery-light.mp4'), dark: url('loop-gallery-dark.mp4'), poster: url('loop-gallery-poster-light.webp') } },
  ...(partial.picture ? { picture: partial.picture } : {}),
}
mkdirSync(MANIFEST_DIR, { recursive: true })
writeFileSync(path.join(MANIFEST_DIR, `${file}.json`), JSON.stringify(manifest, null, 2) + '\n')

// ---- local preview copy (only for the default local base)
if (BASE === '/films-media') {
  const pub = path.resolve('public/films-media', file)
  mkdirSync(pub, { recursive: true })
  for (const n of ['light-1080.mp4', 'light-720.mp4', 'dark-1080.mp4', 'dark-720.mp4', 'poster-light.webp', 'poster-dark.webp',
    'loop-gallery-light.mp4', 'loop-gallery-dark.mp4', 'loop-gallery-poster-light.webp', 'loop-gallery-poster-dark.webp', 'captions.en.vtt'])
    copyFileSync(path.join(out, n), path.join(pub, n))
}
const mb = (n) => (statSync(path.join(out, n)).size / 1e6).toFixed(1)
console.log(`${partial.id}: ${partial.duration.toFixed(1)} s · 1080 ${mb('light-1080.mp4')}/${mb('dark-1080.mp4')} MB · loop ${mb('loop-gallery-light.mp4')} MB · ${cues.length} captions → ${path.relative(process.cwd(), path.join(MANIFEST_DIR, file + '.json'))}`)
