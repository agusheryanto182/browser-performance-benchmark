/**
 * Phase 1 example: import package metadata only.
 *
 * Benchmark start/stop APIs are not available until Phase 2.
 *
 * Run from repo root after `npm install`:
 *   node packages/core/examples/phase1-metadata.mjs
 */

import { PACKAGE_NAME, PHASE, PHASE_STATUS, VERSION } from '../src/index.js'

console.log(`${PACKAGE_NAME}@${VERSION}`)
console.log(`Phase ${PHASE}: ${PHASE_STATUS}`)
