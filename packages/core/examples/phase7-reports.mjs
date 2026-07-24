/**
 * Phase 7 smoke: generate Markdown / Notion / HTML from a stopped session.
 *
 * Run: node packages/core/examples/phase7-reports.mjs
 */

import {
  createBenchmark,
  generateHTML,
  generateMarkdown,
  generateNotion,
  PHASE,
  SCHEMA_VERSION,
  VERSION,
} from '../src/index.js'

console.log(`browser-performance-benchmark@${VERSION} phase=${PHASE} schema=${SCHEMA_VERSION}`)

const bench = createBenchmark({
  collectNavigation: false,
  collectPaint: false,
  collectResources: false,
})
bench.start()
const result = bench.stop()

const md = generateMarkdown(result, { title: 'Phase 7 smoke report' })
const notion = generateNotion(result, { title: 'Phase 7 smoke report' })
const html = generateHTML(result, { title: 'Phase 7 smoke report' })

console.log('--- markdown (first 400 chars) ---')
console.log(md.slice(0, 400))
console.log('--- notion has paste hint ---')
console.log(notion.includes('Paste this report into Notion'))
console.log('--- html is standalone document ---')
console.log(html.startsWith('<!DOCTYPE html>'), 'length=', html.length)

// Facade methods also work against last result.
console.log(
  'facade markdown title:',
  bench.generateMarkdown(undefined, { title: 'Facade' }).split('\n')[0],
)
