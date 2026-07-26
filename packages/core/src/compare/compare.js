/**
 * Pure before/after comparison engine (Node-safe).
 */

import { normalizeCompareOptions } from './options.js'
import { COMPARE_METRICS, COMPARISON_SCHEMA_VERSION } from './metricsCatalog.js'
import { buildMetricDiff, readPath, toNumberOrNull } from './metricDiff.js'
import { diffResources } from './diffResources.js'
import { assertCompatibleSchemas, assertValidResult } from './validate.js'

/**
 * @typedef {object} ComparisonSummary
 * @property {number} regressionCount
 * @property {number} improvementCount
 * @property {number} unchangedCount
 * @property {number} otherCount Non-comparable metrics (added/removed/unknown); the
 *   four counts sum to `metrics.length`.
 * @property {boolean} hasRegressions
 *
 * @typedef {object} ComparisonResult
 * @property {string} schemaVersion Comparison document schema (`1.0.0`).
 * @property {string} beforeSchemaVersion
 * @property {string} afterSchemaVersion
 * @property {{ comparedAt: string, warnings: string[], absoluteThreshold: number, percentThreshold: number }} meta
 * @property {ComparisonSummary} summary
 * @property {import('./metricDiff.js').MetricDiff[]} metrics
 * @property {import('./metricDiff.js').MetricDiff[]} regressions
 * @property {import('./metricDiff.js').MetricDiff[]} improvements
 * @property {{ added: string[], removed: string[], changed: import('./diffResources.js').ResourceChange[] }} resources
 */

/**
 * Compare two BenchmarkResult documents.
 *
 * @param {import('../schema/types.js').BenchmarkResult} before
 * @param {import('../schema/types.js').BenchmarkResult} after
 * @param {import('./options.js').CompareOptions} [options]
 * @returns {ComparisonResult}
 */
export function compare(before, after, options = {}) {
  assertValidResult(before, 'before')
  assertValidResult(after, 'after')
  assertCompatibleSchemas(before.schemaVersion, after.schemaVersion)

  const thresholds = normalizeCompareOptions(options)
  /** @type {string[]} */
  const warnings = []

  if (before.schemaVersion !== after.schemaVersion) {
    warnings.push(
      `Minor/patch schema versions differ (before=${before.schemaVersion}, after=${after.schemaVersion}). Comparing compatible majors.`,
    )
  }

  /** @type {import('./metricDiff.js').MetricDiff[]} */
  const metrics = []

  for (const entry of COMPARE_METRICS) {
    const beforeValue = toNumberOrNull(readPath(before, entry.key))
    const afterValue = toNumberOrNull(readPath(after, entry.key))
    metrics.push(
      buildMetricDiff({
        key: entry.key,
        label: entry.label,
        before: beforeValue,
        after: afterValue,
        higherIsWorse: entry.higherIsWorse,
        thresholds,
      }),
    )
  }

  // Resource count as an extra stable metric.
  const beforeResourceCount = Array.isArray(before.resources) ? before.resources.length : 0
  const afterResourceCount = Array.isArray(after.resources) ? after.resources.length : 0
  metrics.push(
    buildMetricDiff({
      key: 'resources.count',
      label: 'Resource count',
      before: beforeResourceCount,
      after: afterResourceCount,
      higherIsWorse: true,
      thresholds,
    }),
  )

  const resources = diffResources(before, after)
  const regressions = metrics.filter((m) => m.status === 'regression')
  const improvements = metrics.filter((m) => m.status === 'improvement')
  const unchangedCount = metrics.filter((m) => m.status === 'unchanged').length
  // Metrics present in only one run or non-comparable (added/removed/unknown).
  // Tracked so the four counts total metrics.length rather than silently drop.
  const otherCount = metrics.length - regressions.length - improvements.length - unchangedCount

  return {
    schemaVersion: COMPARISON_SCHEMA_VERSION,
    beforeSchemaVersion: before.schemaVersion,
    afterSchemaVersion: after.schemaVersion,
    meta: {
      comparedAt: thresholds.comparedAt,
      warnings,
      absoluteThreshold: thresholds.absoluteThreshold,
      percentThreshold: thresholds.percentThreshold,
    },
    summary: {
      regressionCount: regressions.length,
      improvementCount: improvements.length,
      unchangedCount,
      otherCount,
      hasRegressions: regressions.length > 0,
    },
    metrics,
    regressions,
    improvements,
    resources,
  }
}
