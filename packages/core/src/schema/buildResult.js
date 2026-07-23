import { SCHEMA_VERSION } from './constants.js'

/**
 * Build a Phase 2 BenchmarkResult snapshot.
 * Later phases may add optional sections without breaking this shape.
 *
 * @param {object} params
 * @param {import('./types.js').BenchmarkMeta} params.meta
 * @param {import('./types.js').NavigationTimingSummary|null} [params.navigation]
 * @param {import('./types.js').PaintTimingSummary|null} [params.paint]
 * @param {import('./types.js').ResourceEntryNormalized[]} [params.resources]
 * @returns {import('./types.js').BenchmarkResult}
 */
export function buildBenchmarkResult({ meta, navigation = null, paint = null, resources = [] }) {
  /** @type {import('./types.js').BenchmarkResult} */
  const result = {
    schemaVersion: SCHEMA_VERSION,
    meta: {
      createdAt: meta.createdAt,
      durationMs: meta.durationMs,
      warnings: [...(meta.warnings || [])],
    },
    resources: [...resources],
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
