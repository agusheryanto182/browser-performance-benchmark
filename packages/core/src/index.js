/**
 * Public entry point for the browser-performance-benchmark core package.
 *
 * Phase 11 ships the CLI, Playwright helper, and GitHub Action alongside the core
 * engine, analyzers, SPA navigation, cache/compression, reporters, and comparison.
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
  InvalidResultError,
  SchemaMismatchError,
} from './errors/index.js'
export { createBenchmark, PerformanceBenchmark } from './api/createBenchmark.js'
export {
  analyzeBundles,
  classifyBundleKind,
  formatBundlesMarkdownSnippet,
  analyzeNetwork,
  classifyNetworkKind,
  formatNetworkMarkdownSnippet,
  analyzeCache,
  classifyCacheDisposition,
  formatCacheMarkdownSnippet,
  analyzeCompression,
  classifyCompression,
  formatCompressionMarkdownSnippet,
  analyzeHttpErrors,
  classifyHttpStatus,
  formatHttpErrorsMarkdownSnippet,
  HTTP_ERROR_MIN_STATUS,
  analyzeWindowCoverage,
} from './analyzers/index.js'
export { attributeResourcesInWindow, buildNavigationSegment } from './navigation/index.js'
export {
  generateJSON,
  generateMarkdown,
  generateNotion,
  generateHTML,
  escapeHtml,
  normalizeReportOptions,
} from './reporters/index.js'
export {
  compare,
  formatComparisonMarkdown,
  normalizeCompareOptions,
  COMPARE_METRICS,
  COMPARISON_SCHEMA_VERSION,
} from './compare/index.js'
