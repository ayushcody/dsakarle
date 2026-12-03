import { existsSync } from 'node:fs'
// "Same pixels" check: screenshot the live Stage scene and the film-stage render of the same tracer,
// preset and frame, in both themes, and put them side by side.
//
//   npm run dev -- -p 3000                      (the site)
//   node films/_kit/scripts/gallery-serve.mjs   (the kit, port 4400)
//   node films/_kit/scripts/gallery-shots.mjs [outDir] [--only array,tree] [--site http://localhost:3000] [--kit http://localhost:4400]
//
// Writes (default outDir: $TMPDIR/kit-shots) <kind>-<theme>-site.png, <kind>-<theme>-film.png and <kind>-<theme>-pair.png to outDir.
// The film side is drawn at the scale the site drew the svg at (measured), so the pair compares 1:1.
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = resolve(KIT, '../..')
const require = createRequire(join(ROOT, 'package.json'))
const { chromium } = require('@playwright/test')

const args = process.argv.slice(2)
const flag = (n, d) => {
  const i = args.indexOf(n)
  return i >= 0 ? args[i + 1] : d
}
const OUT = resolve(args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) ?? join(tmpdir(), 'kit-shots'))
const SITE = flag('--site', 'http://localhost:3000')
const KITURL = flag('--kit', 'http://localhost:4400')
const ONLY = flag('--only', '')

export const CASES = [
  { kind: 'array', tracer: 'sliding-window/max-sum-k', frame: 8 },
  { kind: 'linked-list', tracer: 'linked-lists/reverse', frame: 8 },
  { kind: 'hash-map', tracer: 'hash-maps/put-get', frame: 13 },
  { kind: 'tree', tracer: 'bst/insert', frame: 4 },
  { kind: 'trie', tracer: 'tries/insert', frame: 17 },
  { kind: 'graph', tracer: 'graphs/dijkstra', frame: 12 },
  { kind: 'grid', tracer: 'dynamic-programming/unique-paths', frame: 8 },
  { kind: 'stack', tracer: 'stacks/push-pop', frame: 6 },
  { kind: 'call-tree', tracer: 'recursion/fib-memo', frame: 12 },
  { kind: 'composite', tracer: 'trees/level-order', frame: 11 },
].filter((c) => !ONLY || ONLY.split(',').includes(c.kind))

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined) })
const report = []

for (const c of CASES) {
  const trace = JSON.parse(readFileSync(join(KIT, 'gallery-traces', c.tracer.replace('/', '__'), 'trace.json'), 'utf8'))
  const composite = trace.frames[c.frame].scene.kind === 'composite'
  for (const theme of ['light', 'dark']) {
    const base = join(OUT, `${c.kind}-${theme}`)
    // --- site -------------------------------------------------------------------------------
    const ctx = await browser.newContext({ viewport: { width: 800, height: 1500 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' })
    await ctx.addInitScript((t) => localStorage.setItem('dsakarle-theme', t), theme)
    const page = await ctx.newPage()
    await page.goto(`${SITE}/visualize/${c.tracer}`, { waitUntil: 'networkidle' })
    // The init script sets the stored theme; also pin data-theme in case hydration raced it.
    await page.evaluate((t) => {
      if (document.documentElement.dataset.theme !== t) document.documentElement.dataset.theme = t
    }, theme)
    const range = page.locator('input[type="range"][aria-label^="Step "]').first()
    await range.waitFor()
    await range.fill(String(c.frame))
    await page.waitForTimeout(1600) // springs settle
    await page.evaluate(() => document.fonts.ready)
    const info = await page.evaluate(
      ({ composite }) => {
        const fit = document.querySelector('[class*="sceneFit"]')
        const say = document.querySelector('[aria-live]')?.textContent ?? ''
        const label = document.querySelector('input[type="range"][aria-label^="Step "]')?.getAttribute('aria-label')
        if (composite) {
          const root = fit.querySelector('[role="group"]') ?? fit.firstElementChild
          const r = root.getBoundingClientRect()
          return { k: r.width / root.offsetWidth, width: root.offsetWidth, say, label }
        }
        const svg = fit.querySelector('svg')
        const r = svg.getBoundingClientRect()
        return { k: r.width / svg.viewBox.baseVal.width, say, label }
      },
      { composite },
    )
    const siteEl = composite
      ? page.locator('[class*="sceneFit"] [role="group"]').first()
      : page.locator('[class*="sceneFit"] svg').first()
    await siteEl.screenshot({ path: `${base}-site.png` })
    await ctx.close()

    // --- film -------------------------------------------------------------------------------
    const fctx = await browser.newContext({ viewport: { width: 2400, height: 2400 }, deviceScaleFactor: 1 })
    const fpage = await fctx.newPage()
    const qs = new URLSearchParams({ tracer: c.tracer, frame: String(c.frame), theme, solo: '1', scale: String(info.k) })
    if (composite) qs.set('width', String(info.width))
    await fpage.goto(`${KITURL}/gallery.html?${qs}`)
    await fpage.waitForFunction(() => window.__ready || window.__error)
    await fpage.locator('#scene').screenshot({ path: `${base}-film.png` })
    await fctx.close()

    // --- pair -------------------------------------------------------------------------------
    const pctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 })
    const ppage = await pctx.newPage()
    const img = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`
    await ppage.setContent(
      `<body style="margin:0;background:${theme === 'dark' ? '#121110' : '#FAFAF9'};font:600 14px system-ui;color:#888">
       <div id="p" style="display:inline-flex;gap:24px;padding:16px;align-items:flex-start">
       <figure style="margin:0"><figcaption>site · ${c.tracer} · frame ${c.frame} · ${theme}</figcaption><img src="${img(`${base}-site.png`)}"></figure>
       <figure style="margin:0"><figcaption>film-stage.js · scale ${info.k.toFixed(3)}</figcaption><img src="${img(`${base}-film.png`)}"></figure>
       </div></body>`,
    )
    await ppage.locator('#p').screenshot({ path: `${base}-pair.png` })
    await pctx.close()
    const sayOk = info.say.includes(trace.frames[c.frame].say)
    report.push({ kind: c.kind, theme, scale: +info.k.toFixed(3), step: info.label, narrationMatches: sayOk })
    console.log(`${c.kind}-${theme}: scale ${info.k.toFixed(3)} · ${info.label} · narration ${sayOk ? 'matches trace' : 'DIFFERS'} -> ${base}-pair.png`)
  }
}
await browser.close()
console.log(JSON.stringify(report))
