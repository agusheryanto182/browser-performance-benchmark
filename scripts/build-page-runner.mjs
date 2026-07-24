/**
 * Build the Playwright/CLI page-runner IIFE.
 */

import * as esbuild from 'esbuild'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const entry = path.join(root, 'adapters/playwright/src/page-runner.js')
const outDir = path.join(root, 'adapters/playwright/dist')
const outfile = path.join(outDir, 'bpb-page-runner.iife.js')

await mkdir(outDir, { recursive: true })

const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  globalName: 'BrowserPerfBenchmarkRunner',
  outfile,
  minify: true,
  target: ['es2020'],
  platform: 'browser',
  logLevel: 'info',
  legalComments: 'none',
  metafile: true,
})

const bytes = Buffer.byteLength(await readFile(outfile))
const inputs = Object.keys(result.metafile?.inputs || {}).length
console.log(`page-runner IIFE → ${path.relative(root, outfile)} (${bytes} bytes, ${inputs} inputs)`)
