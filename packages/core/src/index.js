/**
 * Public entry point for the browser-performance-benchmark core package.
 *
 * Phase 2 exports the core lifecycle API and JSON helpers.
 * SPA navigation, analyzers, compare, and Markdown reports arrive in later phases.
 *
 * @module browser-performance-benchmark
 */

export { VERSION, PACKAGE_NAME, PHASE, PHASE_STATUS } from './utils/packageInfo.js'
export { SCHEMA_VERSION, DEFAULT_RESOURCE_CAP } from './schema/index.js'
export {
  BenchmarkError,
  AlreadyStartedError,
  NotStartedError,
  UnsupportedEnvironmentError,
} from './errors/index.js'
export { createBenchmark, PerformanceBenchmark } from './api/createBenchmark.js'
