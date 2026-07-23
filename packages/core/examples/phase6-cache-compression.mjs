/**
 * Phase 6 smoke: cache + compression summaries after stop().
 *
 * Run: node packages/core/examples/phase6-cache-compression.mjs
 */

import {
  createBenchmark,
  formatCacheMarkdownSnippet,
  formatCompressionMarkdownSnippet,
  SCHEMA_VERSION,
  VERSION,
} from '../src/index.js'

console.log(`browser-performance-benchmark@${VERSION} schema=${SCHEMA_VERSION}`)

const bench = createBenchmark({
  collectNavigation: false,
  collectPaint: false,
  collectResources: false,
})
bench.start()
const result = bench.stop()

console.log('cache:', JSON.stringify(result.cache, null, 2))
console.log('compression:', JSON.stringify(result.compression, null, 2))
console.log(formatCacheMarkdownSnippet(result.cache))
console.log(formatCompressionMarkdownSnippet(result.compression))
