// Load a lesson glyph ({paths, dashed?, dots?, title}) from the site's components/glyph/paths.ts.
// paths.ts is plain data built by small helpers, with only a type import, so esbuild's transform
// (from the repo's node_modules) is enough to evaluate it. No copy of the glyph data lives in the kit.

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const cache = new Map()

/** @returns {Promise<{paths:string[], dashed?:string[], dots?:number[][], title:string} | null>} */
export async function loadGlyph(repoRoot, id) {
  if (!id) return null
  if (!cache.has(repoRoot)) {
    const file = path.join(repoRoot, 'components/glyph/paths.ts')
    const require = createRequire(path.join(repoRoot, 'package.json'))
    const esbuild = require('esbuild')
    const { code } = esbuild.transformSync(readFileSync(file, 'utf8'), { loader: 'ts', format: 'esm', target: 'es2020' })
    const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)
    cache.set(repoRoot, mod.GLYPHS || {})
  }
  const all = cache.get(repoRoot)
  const g = all[id] || null
  return g ? JSON.parse(JSON.stringify(g)) : null
}
