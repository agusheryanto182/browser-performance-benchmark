/**
 * Phase 4 example: print network analysis + markdown snippet.
 *
 *   node packages/core/examples/phase4-network.mjs
 */

import {
  createBenchmark,
  formatNetworkMarkdownSnippet,
  SCHEMA_VERSION,
  VERSION,
} from '../src/index.js'

const bench = createBenchmark()
console.log(`browser-performance-benchmark@${VERSION} schema=${SCHEMA_VERSION}`)

bench.start()
const result = bench.stop()

console.log('network:', JSON.stringify(result.network, null, 2))
console.log(formatNetworkMarkdownSnippet(result.network))
