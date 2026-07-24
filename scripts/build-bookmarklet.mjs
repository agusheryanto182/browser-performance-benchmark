/**
 * Build the Phase 9 bookmarklet as a single-file IIFE.
 *
 * Run: node scripts/build-bookmarklet.mjs
 * Or:  npm run build
 */

import * as esbuild from 'esbuild'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const entry = path.join(root, 'adapters/bookmarklet/src/index.js')
const outDir = path.join(root, 'adapters/bookmarklet/dist')
const outfile = path.join(outDir, 'bpb-bookmarklet.iife.js')

await mkdir(outDir, { recursive: true })

const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  // Named IIFE global (also assigns window.__BPB_BOOKMARKLET__ inside boot()).
  globalName: 'BrowserPerfBenchmarkBookmarklet',
  outfile,
  minify: true,
  target: ['es2020'],
  platform: 'browser',
  logLevel: 'info',
  // Keep legal comments out of the bookmarklet payload.
  legalComments: 'none',
  write: true,
  metafile: true,
})

const bytes = Buffer.byteLength((await import('node:fs')).readFileSync(outfile))

// Install helper: javascript: snippet that injects a hosted copy of the IIFE.
const snippet = [
  'javascript:(function(){',
  'if(window.__BPB_BOOKMARKLET__){window.__BPB_BOOKMARKLET__.toggle();return;}',
  'var s=document.createElement("script");',
  's.src="REPLACE_WITH_HOSTED_IIFE_URL";',
  's.async=true;',
  'document.documentElement.appendChild(s);',
  '})();',
].join('')

await writeFile(path.join(outDir, 'bookmarklet-snippet.txt'), `${snippet}\n`, 'utf8')

const inputs = Object.keys(result.metafile?.inputs || {}).length
console.log(
  `bookmarklet build ok → ${path.relative(root, outfile)} (${bytes} bytes, ${inputs} inputs)`,
)
console.log(`snippet template → adapters/bookmarklet/dist/bookmarklet-snippet.txt`)
