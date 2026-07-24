/**
 * Compare module exports — pure / Node-safe.
 */

export { compare } from './compare.js'
export { normalizeCompareOptions } from './options.js'
export { COMPARE_METRICS, COMPARISON_SCHEMA_VERSION } from './metricsCatalog.js'
export { formatComparisonMarkdown } from './formatComparisonMarkdown.js'
export { buildMetricDiff, readPath, toNumberOrNull } from './metricDiff.js'
export { diffResources } from './diffResources.js'
