/**
 * Phase 5 example: SPA navigation segment API shape.
 *
 *   node packages/core/examples/phase5-spa-navigation.mjs
 *
 * In a real SPA browser session, call startNavigation/stopNavigation around
 * client-side route changes while a start() session is active.
 *
 * Note the two views of one segment: what stopNavigation() returns is provisional,
 * because a resource entry only reaches the timeline once its response is fully
 * received. result.navigations is re-attributed at stop() and is authoritative.
 */

import { createBenchmark, SCHEMA_VERSION, VERSION } from '../src/index.js'

const bench = createBenchmark()
console.log(`browser-performance-benchmark@${VERSION} schema=${SCHEMA_VERSION}`)

bench.start()
bench.startNavigation('example-route')
const segment = bench.stopNavigation()
const result = bench.stop()

console.log('provisional segment:', JSON.stringify(segment, null, 2))
console.log('navigations count:', result.navigations.length)
console.log('final resources in segment:', result.navigations[0].resources.length)
