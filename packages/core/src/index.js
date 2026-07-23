/**
 * Public entry point for the browser-performance-benchmark core package.
 *
 * Phase 4 adds pure network/API analysis over Resource Timing entries.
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
export {
  analyzeBundles,
  classifyBundleKind,
  formatBundlesMarkdownSnippet,
  analyzeNetwork,
  classifyNetworkKind,
  formatNetworkMarkdownSnippet,
} from './analyzers/index.js'
