import { SCHEMA_VERSION } from './constants.js'
import { analyzeBundles } from '../analyzers/bundleAnalyzer.js'
import { analyzeNetwork } from '../analyzers/networkAnalyzer.js'

/**
 * Build a BenchmarkResult snapshot (schema 1.3.0+).
 *
 * @param {object} params
 * @param {import('./types.js').BenchmarkMeta} params.meta
 * @param {import('./types.js').NavigationTimingSummary|null} [params.navigation]
 * @param {import('./types.js').PaintTimingSummary|null} [params.paint]
 * @param {import('./types.js').ResourceEntryNormalized[]} [params.resources]
 * @param {import('./types.js').BundleAnalysis|null} [params.bundles]
 * @param {import('./types.js').NetworkAnalysis|null} [params.network]
 * @param {import('./types.js').NavigationSegmentResult[]} [params.navigations]
 * @returns {import('./types.js').BenchmarkResult}
 */
export function buildBenchmarkResult({
  meta,
  navigation = null,
  paint = null,
  resources = [],
  bundles = null,
  network = null,
  navigations = [],
}) {
  const resourceList = [...resources]

  /** @type {import('./types.js').BenchmarkResult} */
  const result = {
    schemaVersion: SCHEMA_VERSION,
    meta: {
      createdAt: meta.createdAt,
      durationMs: meta.durationMs,
      warnings: [...(meta.warnings || [])],
    },
    resources: resourceList,
    bundles: bundles || analyzeBundles(resourceList),
    network: network || analyzeNetwork(resourceList),
    navigations: [...navigations],
  }

  if (meta.userAgent !== undefined) {
    result.meta.userAgent = meta.userAgent
  }
  if (meta.url !== undefined) {
    result.meta.url = meta.url
  }
  if (meta.title !== undefined) {
    result.meta.title = meta.title
  }

  if (navigation) {
    result.navigation = navigation
  }
  if (paint) {
    result.paint = paint
  }

  return result
}
