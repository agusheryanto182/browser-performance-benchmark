/**
 * Phase 3 example: start/stop and print bundle analysis + markdown snippet.
 *
 *   node packages/core/examples/phase3-bundles.mjs
 */

import {
  createBenchmark,
  formatBundlesMarkdownSnippet,
  SCHEMA_VERSION,
  VERSION,
} from '../src/index.js'

const bench = createBenchmark()
console.log(`browser-performance-benchmark@${VERSION} schema=${SCHEMA_VERSION}`)

bench.start()
const result = bench.stop()

console.log('bundles:', JSON.stringify(result.bundles, null, 2))
console.log(formatBundlesMarkdownSnippet(result.bundles))
