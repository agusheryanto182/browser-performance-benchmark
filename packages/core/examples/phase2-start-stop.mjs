/**
 * Phase 2 example: collect Navigation / Paint / Resource Timing and print JSON.
 *
 * In a real browser page:
 *   import { createBenchmark } from 'browser-performance-benchmark'
 *
 * This Node/happy-dom-friendly script shows the API shape with mocks disabled —
 * run it in a browser console after bundling, or use the manual testing guide.
 *
 * From repo root (API smoke only — collectors warn without real entries):
 *   node packages/core/examples/phase2-start-stop.mjs
 */

import { createBenchmark, SCHEMA_VERSION, VERSION } from '../src/index.js'

const bench = createBenchmark({
  collectNavigation: true,
  collectPaint: true,
  collectResources: true,
})

console.log(`browser-performance-benchmark@${VERSION} schema=${SCHEMA_VERSION}`)
bench.start()
const result = bench.stop()
console.log(bench.toJSON(result, true))
console.log(`resources=${result.resources.length} warnings=${result.meta.warnings.length}`)
