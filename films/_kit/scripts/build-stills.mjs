#!/usr/bin/env node
// Keyframe stills of a built film, in light and dark, by seeking the composition's own timeline.
//
//   node films/_kit/scripts/build-stills.mjs <film_dir>/video <out_dir> [--at 1,12.5,40] [--themes light,dark]
//                                            [--chapters] [--browser /path/to/chromium]
//
// Serves the project over a throwaway local http server (ES modules need http), opens index.html?theme=<t>
// at 1920×1080, seeks window.__timelines.main to each time and saves <out_dir>/<theme>-<t>.png.
// --chapters adds every chapter start + 1.2 s and every predict pause from ../out/manifest.partial.json.
// Uses @playwright/test from the repo root; it never downloads a browser.

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.resolve(KIT, '../../package.json'))
const { chromium } = require('@playwright/test')

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.png': 'image/png', '.svg': 'image/svg+xml' }

export function serve(root) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      const f = path.join(root, u === '/' ? 'index.html' : u)
      if (!f.startsWith(path.resolve(root)) || !existsSync(f)) { res.writeHead(404); res.end(); return }
      res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' })
      res.end(readFileSync(f))
    })
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
  })
}

export async function stills(videoDir, outDir, { at = [], themes = ['light', 'dark'], browser } = {}) {
  videoDir = path.resolve(videoDir)
  mkdirSync(outDir, { recursive: true })
  const { server, port } = await serve(videoDir)
  const b = await chromium.launch({ executablePath: browser || process.env.FILM_BROWSER || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined) })
  const files = []
  const errors = []
  try {
    for (const theme of themes) {
      const page = await b.newPage({ viewport: { width: 1920, height: 1080 } })
      page.on('pageerror', (e) => errors.push(`${theme}: ${e.message}`))
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`${theme}: ${m.text()}`) })
      await page.goto(`http://127.0.0.1:${port}/index.html?theme=${theme}`)
      await page.waitForFunction(() => window.__timelines && window.__timelines.main && window.__film, null, { timeout: 15000 })
      await page.evaluate(() => document.fonts.ready)
      for (const t of at) {
        await page.evaluate((t) => { window.__timelines.main.seek(t, false) }, t)
        // the timeline's onUpdate draws; confirm it did (a seek to the current time fires nothing)
        await page.evaluate((t) => { if (Math.abs(window.__timelines.main.time() - t) > 1e-3) throw new Error('seek failed') }, t)
        const f = path.join(outDir, `${theme}-${String(t).replace('.', '_')}.png`)
        await page.screenshot({ path: f })
        files.push(f)
      }
      await page.close()
    }
  } finally {
    await b.close()
    server.close()
  }
  return { files, errors }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const pos = []
  const o = { at: [], themes: ['light', 'dark'] }
  let chapters = false
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--at') o.at.push(...args[++i].split(',').map(Number))
    else if (args[i] === '--themes') o.themes = args[++i].split(',')
    else if (args[i] === '--browser') o.browser = args[++i]
    else if (args[i] === '--chapters') chapters = true
    else pos.push(args[i])
  }
  if (pos.length < 2) {
    console.error('usage: node films/_kit/scripts/build-stills.mjs <video_dir> <out_dir> [--at 1,2.5] [--chapters] [--themes light,dark]')
    process.exit(2)
  }
  if (chapters) {
    const m = JSON.parse(readFileSync(path.join(pos[0], '../out/manifest.partial.json'), 'utf8'))
    o.at.push(...m.chapters.map((c) => +(c.t + 1.2).toFixed(2)), ...m.predicts.map((p) => +(p.t + 1).toFixed(2)), +(m.duration - 1).toFixed(2))
  }
  if (o.at.length === 0) o.at = [0.5]
  o.at = [...new Set(o.at)].sort((a, b) => a - b)
  const { files, errors } = await stills(pos[0], pos[1], o)
  for (const f of files) console.log(f)
  for (const e of errors) console.error(`page error: ${e}`)
  if (errors.length) process.exit(1)
}
