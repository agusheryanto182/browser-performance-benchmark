/**
 * Stable metric catalog for compare().
 * Keys are intentional and must not rename without a comparison schema bump.
 */

/** @type {Array<{ key: string, label: string, higherIsWorse: boolean }>} */
export const COMPARE_METRICS = [
  { key: 'meta.durationMs', label: 'Session duration (ms)', higherIsWorse: true },
  { key: 'navigation.responseStart', label: 'TTFB (responseStart)', higherIsWorse: true },
  { key: 'navigation.duration', label: 'Navigation duration', higherIsWorse: true },
  { key: 'navigation.domComplete', label: 'DOM complete', higherIsWorse: true },
  { key: 'navigation.loadEventEnd', label: 'Load event end', higherIsWorse: true },
  { key: 'navigation.transferSize', label: 'Document transfer size', higherIsWorse: true },
  { key: 'paint.firstPaint', label: 'First Paint', higherIsWorse: true },
  { key: 'paint.firstContentfulPaint', label: 'First Contentful Paint', higherIsWorse: true },
  { key: 'bundles.totals.count', label: 'Bundle count', higherIsWorse: true },
  {
    key: 'bundles.totals.transferSize',
    label: 'Bundle transfer total',
    higherIsWorse: true,
  },
  { key: 'bundles.js.transferSize', label: 'JS transfer total', higherIsWorse: true },
  { key: 'bundles.css.transferSize', label: 'CSS transfer total', higherIsWorse: true },
  { key: 'network.count', label: 'API-like request count', higherIsWorse: true },
  { key: 'network.totals.duration', label: 'API duration total', higherIsWorse: true },
  { key: 'network.totals.transferSize', label: 'API transfer total', higherIsWorse: true },
  { key: 'cache.counts.network', label: 'Cache: network', higherIsWorse: true },
  { key: 'cache.counts.unknown', label: 'Cache: unknown', higherIsWorse: true },
  { key: 'cache.counts.memory', label: 'Cache: memory', higherIsWorse: false },
  { key: 'compression.counts.none', label: 'Compression: none', higherIsWorse: true },
  { key: 'compression.counts.unknown', label: 'Compression: unknown', higherIsWorse: true },
]

/** Comparison document schema version (separate from BenchmarkResult). */
export const COMPARISON_SCHEMA_VERSION = '1.1.0'
