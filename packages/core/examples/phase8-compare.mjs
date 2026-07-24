/**
 * Phase 8 smoke: compare two BenchmarkResult fixtures and print Markdown.
 *
 * Run: node packages/core/examples/phase8-compare.mjs
 */

import {
  COMPARISON_SCHEMA_VERSION,
  compare,
  formatComparisonMarkdown,
  PHASE,
  SCHEMA_VERSION,
  VERSION,
} from '../src/index.js'

console.log(
  `browser-performance-benchmark@${VERSION} phase=${PHASE} resultSchema=${SCHEMA_VERSION} comparisonSchema=${COMPARISON_SCHEMA_VERSION}`,
)

/** @type {import('../src/schema/types.js').BenchmarkResult} */
const before = {
  schemaVersion: SCHEMA_VERSION,
  meta: {
    createdAt: '2026-07-24T10:00:00.000Z',
    durationMs: 1000,
    warnings: [],
    url: 'https://example.test/',
  },
  paint: { firstPaint: 80, firstContentfulPaint: 100 },
  resources: [
    {
      name: 'https://example.test/app.js',
      initiatorType: 'script',
      startTime: 0,
      duration: 40,
      transferSize: 50000,
      encodedBodySize: 48000,
      decodedBodySize: 120000,
      fetchStart: 0,
      responseEnd: 40,
    },
  ],
  bundles: {
    js: { count: 1, transferSize: 50000, encodedBodySize: 48000, decodedBodySize: 120000 },
    css: { count: 0, transferSize: 0, encodedBodySize: 0, decodedBodySize: 0 },
    totals: { count: 1, transferSize: 50000, encodedBodySize: 48000, decodedBodySize: 120000 },
    largest: {
      name: 'https://example.test/app.js',
      kind: 'js',
      transferSize: 50000,
      encodedBodySize: 48000,
      decodedBodySize: 120000,
    },
    unknownSizeCount: 0,
  },
  network: {
    count: 0,
    fetchCount: 0,
    xhrCount: 0,
    otherCount: 0,
    totals: { duration: 0, transferSize: 0, encodedBodySize: 0, decodedBodySize: 0 },
    slowest: null,
    largest: null,
    statusCounts: {},
    unknownStatusCount: 0,
  },
  cache: {
    counts: { memory: 0, disk: 0, network: 1, unknown: 0 },
    total: 1,
    heuristic: 'smoke',
  },
  compression: {
    counts: { gzip: 0, brotli: 0, deflate: 0, none: 0, unknown: 1 },
    total: 1,
    encodedBodySizeTotal: 48000,
    decodedBodySizeTotal: 120000,
    heuristic: 'smoke',
  },
  navigations: [],
}

const after = structuredClone(before)
after.paint.firstContentfulPaint = 160
after.bundles.totals.transferSize = 60000
after.bundles.js.transferSize = 60000
after.resources[0].transferSize = 60000
after.resources.push({
  name: 'https://example.test/extra.js',
  initiatorType: 'script',
  startTime: 0,
  duration: 10,
  transferSize: 1000,
  encodedBodySize: 900,
  decodedBodySize: 2000,
  fetchStart: 0,
  responseEnd: 10,
})

const diff = compare(before, after, {
  comparedAt: '2026-07-24T12:00:00.000Z',
  percentThreshold: 0,
})

console.log('hasRegressions:', diff.summary.hasRegressions)
console.log('regressionCount:', diff.summary.regressionCount)
console.log(formatComparisonMarkdown(diff, { title: 'Phase 8 smoke comparison' }))
