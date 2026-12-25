#!/usr/bin/env node
/**
 * `npm run films:placeholder` — DEV ONLY. Writes silent placeholder media for the film
 * fixtures in content/films-dev/*.json into public/films-dev/ (git-ignored), so the film
 * player, the Stage handoff and the explorable picture can be built and tested before
 * the real films are rendered.
 *
 * Every file a fixture points at under /films-dev/ is generated:
 *   sources  -> a plain paper-coloured MP4 (no audio) with the film id, theme and size,
 *               a large m:ss timecode, the chapter title and the tracer frame burned in
 *   poster   -> a WebP still of the same design
 *   captions -> WebVTT built from the transcript
 *   loops    -> 4 s silent loops (light/dark) plus a WebP poster
 *
 * Needs ffmpeg with libx264, libwebp and drawtext. Skips files that already exist; pass
 * --force to rebuild. The hex colours below copy --paper / --ink / --ink-3 / --coral-ink
 * from app/globals.css (placeholders only; real films take tokens from film-theme.mjs).
 */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FIXTURES = path.join(ROOT, 'content', 'films-dev')
const PUBLIC = path.join(ROOT, 'public')
const FORCE = process.argv.includes('--force')
const FFMPEG = process.env.FFMPEG || 'ffmpeg'

const THEMES = {
  light: { paper: '0xFAFAF9', ink: '0x1C1917', ink3: '0x6B6560', accent: '0xA83A1D' },
  dark: { paper: '0x121110', ink: '0xF5F5F4', ink3: '0xA8A29E', accent: '0xF5A584' },
}
const SIZES = { 1080: [1920, 1080], 720: [1280, 720] }

function findFont() {
  for (const query of ['Inter:style=SemiBold', 'Inter', 'DejaVu Sans:style=Bold', 'sans-serif']) {
    const r = spawnSync('fc-match', ['-f', '%{file}', query], { encoding: 'utf8' })
    if (r.status === 0 && r.stdout && fs.existsSync(r.stdout.trim())) return r.stdout.trim()
  }
  throw new Error('No font found (fc-match). Install fontconfig and a sans font.')
}

/** Escape text for drawtext inside a single-quoted filter option. */
function esc(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/%/g, '\\%').replace(/,/g, '\\,')
}

function outPath(url) {
  if (!url.startsWith('/films-dev/')) return null
  return path.join(PUBLIC, url)
}

function need(file) {
  if (!file) return false
  if (!FORCE && fs.existsSync(file) && fs.statSync(file).size > 0) return false
  fs.mkdirSync(path.dirname(file), { recursive: true })
  return true
}

function ffmpeg(args) {
  execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })
}

const FONT = findFont()

/** The drawtext chain for a full placeholder film. */
function filmFilters(film, theme, w, h) {
  const c = THEMES[theme]
  const k = h / 1080
  const px = (n) => Math.round(n * k)
  const f = []
  const dt = (opts) => f.push(`drawtext=fontfile='${FONT}':${opts}`)
  dt(`text='${esc(`DEV PLACEHOLDER · ${film.kind === 'short' ? 'algorithm short' : 'lesson film'}`)}':fontcolor=${c.ink3}:fontsize=${px(30)}:x=${px(96)}:y=${px(80)}`)
  dt(`text='${esc(film.id)}':fontcolor=${c.ink}:fontsize=${px(72)}:x=(w-text_w)/2:y=${px(300)}`)
  dt(`text='${esc(`${theme} · ${h}p`)}':fontcolor=${c.ink3}:fontsize=${px(44)}:x=(w-text_w)/2:y=${px(400)}`)
  // m:ss timecode, large, so seeking is easy to check by eye.
  dt(`text='%{eif\\:floor(t/60)\\:d}\\:%{eif\\:mod(floor(t)\\,60)\\:d\\:2}':fontcolor=${c.ink}:fontsize=${px(200)}:x=(w-text_w)/2:y=${px(500)}`)
  film.chapters.forEach((ch, i) => {
    const end = film.chapters[i + 1]?.t ?? film.duration + 1
    dt(`text='${esc(`Chapter ${i + 1} · ${ch.title}`)}':fontcolor=${c.accent}:fontsize=${px(48)}:x=(w-text_w)/2:y=${px(800)}:enable='between(t\\,${ch.t}\\,${end - 0.001})'`)
  })
  ;(film.sync ?? []).forEach((s, i) => {
    const end = film.sync[i + 1]?.t ?? film.duration + 1
    dt(`text='${esc(`tracer frame ${s.frame}`)}':fontcolor=${c.ink3}:fontsize=${px(36)}:x=(w-text_w)/2:y=${px(880)}:enable='between(t\\,${s.t}\\,${end - 0.001})'`)
  })
  return f.join(',')
}

function makeFilm(film, theme, size, file) {
  const [w, h] = SIZES[size]
  const filters = filmFilters(film, theme, w, h)
  const script = path.join(path.dirname(file), `.filters-${theme}-${size}.txt`)
  fs.writeFileSync(script, filters)
  try {
    ffmpeg([
      '-f', 'lavfi', '-i', `color=c=${THEMES[theme].paper}:s=${w}x${h}:r=15:d=${film.duration}`,
      '-filter_script:v', script,
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '32', '-pix_fmt', 'yuv420p',
      '-g', '15', '-movflags', '+faststart', '-an', file,
    ])
  } finally {
    fs.rmSync(script, { force: true })
  }
}

function makeStill(film, theme, file, label) {
  const [w, h] = [1280, 720]
  const c = THEMES[theme]
  const filters = label
    ? `drawtext=fontfile='${FONT}':text='${esc(label)}':fontcolor=${c.ink}:fontsize=64:x=(w-text_w)/2:y=(h-text_h)/2`
    : filmFilters(film, theme, w, h)
  ffmpeg([
    '-f', 'lavfi', '-i', `color=c=${c.paper}:s=${w}x${h}:r=1:d=2`,
    '-vf', filters, '-frames:v', '1', '-ss', '0', '-c:v', 'libwebp', '-quality', '70', file,
  ])
}

function makeLoop(name, theme, file) {
  const c = THEMES[theme]
  // A dot sliding left to right over 4 s: enough motion to see the loop play.
  const filters = [
    `drawtext=fontfile='${FONT}':text='${esc(`loop · ${name} · ${theme}`)}':fontcolor=${c.ink}:fontsize=40:x=(w-text_w)/2:y=110`,
    `drawtext=fontfile='${FONT}':text='●':fontcolor=${c.accent}:fontsize=56:x=40+(w-120)*mod(t\\,4)/4:y=210`,
  ].join(',')
  ffmpeg([
    '-f', 'lavfi', '-i', `color=c=${c.paper}:s=640x360:r=15:d=4`,
    '-vf', filters, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '32', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', '-an', file,
  ])
}

function vttTime(t) {
  const ms = Math.round(t * 1000)
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0')
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0')
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')
  return `${h}:${m}:${s}.${String(ms % 1000).padStart(3, '0')}`
}

function makeVtt(film, file) {
  const lines = ['WEBVTT', '']
  film.transcript.forEach((line, i) => {
    const end = Math.min(film.transcript[i + 1]?.t ?? film.duration, film.duration)
    lines.push(`${i + 1}`, `${vttTime(line.t)} --> ${vttTime(Math.max(end, line.t + 0.5))}`, line.text, '')
  })
  fs.writeFileSync(file, lines.join('\n'))
}

function loops(film) {
  const out = []
  if (film.loops?.gallery) out.push(['gallery', film.loops.gallery])
  for (const [k, v] of Object.entries(film.loops?.picture ?? {})) out.push([k, v])
  for (const spot of film.picture ?? []) if (spot.loop) out.push([spot.target, spot.loop])
  return out
}

if (!fs.existsSync(FIXTURES)) {
  console.log('films:placeholder: no content/films-dev, nothing to do.')
  process.exit(0)
}

let made = 0
for (const name of fs.readdirSync(FIXTURES).filter((n) => n.endsWith('.json')).sort()) {
  const film = JSON.parse(fs.readFileSync(path.join(FIXTURES, name), 'utf8'))
  for (const theme of ['light', 'dark']) {
    for (const size of ['1080', '720']) {
      const file = outPath(film.sources[theme][size])
      if (need(file)) {
        makeFilm(film, theme, size, file)
        made++
      }
    }
    const poster = outPath(film.poster[theme])
    if (need(poster)) {
      makeStill(film, theme, poster)
      made++
    }
  }
  const vtt = outPath(film.captions.en)
  if (need(vtt)) {
    makeVtt(film, vtt)
    made++
  }
  for (const [label, loop] of loops(film)) {
    for (const theme of ['light', 'dark']) {
      const file = outPath(loop[theme])
      if (need(file)) {
        makeLoop(label, theme, file)
        made++
      }
    }
    const poster = loop.poster && outPath(loop.poster)
    if (need(poster)) {
      makeStill(film, 'light', poster, `loop · ${label}`)
      made++
    }
  }
  console.log(`films:placeholder: ${film.id} ready`)
}
console.log(`films:placeholder: ${made} file${made === 1 ? '' : 's'} written to public/films-dev/`)
