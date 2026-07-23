/**
 * Public entry point for the browser-performance-benchmark core package.
 *
 * Phase 1 exports package metadata only.
 * Benchmark APIs (start/stop/compare/reporters) are intentionally absent
 * until Phase 2+ is approved and implemented.
 *
 * @module browser-performance-benchmark
 */

export { VERSION, PACKAGE_NAME, PHASE, PHASE_STATUS } from './utils/packageInfo.js'
