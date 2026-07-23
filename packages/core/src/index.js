/**
 * Public entry point for the browser-performance-benchmark core package.
 *
 * Phase 5 adds SPA navigation segment measurement.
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
  NavigationAlreadyStartedError,
  NavigationNotStartedError,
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
export { attributeResourcesInWindow, buildNavigationSegment } from './navigation/index.js'
